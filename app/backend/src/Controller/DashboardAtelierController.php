<?php

namespace App\Controller;

use App\Repository\AbonnementRepository;
use App\Repository\ClientRepository;
use App\Repository\CommandeRepository;
use App\Repository\PaymentRepository;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class DashboardAtelierController extends AbstractController
{
    #[Route('/api/atelier/dashboard', methods: ['GET'])]
    public function index(
        ClientRepository $clientRepo,
        CommandeRepository $commandeRepo,
        PaymentRepository $paymentRepo,
        AbonnementRepository $abonnementRepo
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'success' => false,
                'error' => 'Utilisateur non authentifié'
            ], 401);
        }

        $atelier = $user->getAtelier();

        if (!$atelier) {
            return $this->json([
                'success' => false,
                'error' => 'Aucun atelier associé à cet utilisateur'
            ], 403);
        }

        // ============================================================
        // CLIENTS — scoped by atelier (multi-tenant FIX)
        // ============================================================
        $clientsCount = $clientRepo->count(['atelier' => $atelier]);

        // ============================================================
        // COMMANDES — scoped by atelier + non-archived
        // ============================================================
        $commandesCount = $commandeRepo->count([
            'atelier' => $atelier,
            'archivedAt' => null,
        ]);

        // ============================================================
        // ABONNEMENTS — scoped by atelier
        // ============================================================
        $abonnementsCount = $abonnementRepo->count(['atelier' => $atelier]);

        // ============================================================
        // CHIFFRE D'AFFAIRES — payments mte3 commandes mte3 atelier
        // (filtrage via jointure payment → commande → atelier)
        // ============================================================
        $chiffreAffaire = $paymentRepo->createQueryBuilder('p')
            ->select('COALESCE(SUM(p.amount), 0)')
            ->join('p.commande', 'c')
            ->where('c.atelier = :atelier')
            ->setParameter('atelier', $atelier)
            ->getQuery()
            ->getSingleScalarResult();

        return $this->json([
            'success' => true,
            'clients' => $clientsCount,
            'commandes' => $commandesCount,
            'abonnements' => $abonnementsCount,
            'chiffreAffaire' => (float) $chiffreAffaire,
        ]);
    }
}