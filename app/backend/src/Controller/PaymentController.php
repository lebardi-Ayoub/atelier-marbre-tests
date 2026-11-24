<?php

namespace App\Controller;

use App\Entity\Payment;
use App\Entity\Commande;
use App\Repository\CommandeRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/payment')]
class PaymentController extends AbstractController
{
    #[Route('/{commandeId}', methods: ['POST'])]
    public function pay(
        int $commandeId,
        Request $request,
        CommandeRepository $commandeRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $this->getUser();
        if (!$user) {
            return $this->json(['message' => 'Non authentifié'], 401);
        }

        $commande = $commandeRepository->find($commandeId);
        if (!$commande) {
            return $this->json(['message' => 'Commande introuvable'], 404);
        }

        // =========================================================
        // MULTI-TENANCY CHECK (FIX CRITIQUE)
        // =========================================================
        if (!in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            if ($commande->getAtelier()?->getId() !== $user->getAtelier()?->getId()) {
                return $this->json(['message' => 'Accès refusé à cette commande'], 403);
            }
        }

        $data = json_decode($request->getContent(), true);
        $amount = (float) ($data['amount'] ?? 0);

        // Validation mte3 el montant
        if ($amount <= 0) {
            return $this->json(['message' => 'Le montant doit être supérieur à 0'], 400);
        }

        $reste = (float) $commande->getReste();
        if ($amount > $reste) {
            return $this->json(['message' => 'Le montant dépasse le reste à payer'], 400);
        }

        $payment = new Payment();
        $payment->setAmount($amount);
        $payment->setCommande($commande);

        $em->persist($payment);

        $commande->setAvance($commande->getAvance() + $amount);

        $em->flush();

        return $this->json([
            'message' => 'Paiement enregistré',
            'nouveauReste' => $commande->getReste()
        ]);
    }
}