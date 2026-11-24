<?php


namespace App\Controller;

use App\Entity\Abonnement;
use App\Entity\PaiementAbonnement;
use App\Repository\AbonnementRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/paiements-abonnements')]
class PaiementAbonnementController extends AbstractController
{
    private function verifierAdmin(): ?JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'success' => false,
                'message' => 'Authentification requise.',
            ], 401);
        }

        if (!in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            return $this->json([
                'success' => false,
                'message' => 'Accès réservé à l’administrateur.',
            ], 403);
        }

        return null;
    }

    #[Route('', name: 'paiements_abonnements_index', methods: ['GET'])]
    public function index(
        AbonnementRepository $abonnementRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $authError = $this->verifierAdmin();

        if ($authError) {
            return $authError;
        }

        $abonnements = $abonnementRepository->findAllWithAtelier();
        $paiementRepository = $em->getRepository(PaiementAbonnement::class);

        $resultat = [];
        $totalPaye = 0.0;
        $totalAttente = 0.0;

        foreach ($abonnements as $abonnement) {
            $paiement = $paiementRepository->findOneBy(
                ['abonnement' => $abonnement],
                ['id' => 'DESC']
            );

            $montant = (float) $abonnement->getPrix();
            $paye = $paiement !== null
                && $paiement->getStatut() === 'Payé';

            if ($paye) {
                $totalPaye += (float) $paiement->getMontant();
            } else {
                $totalAttente += $montant;
            }

            $atelier = $abonnement->getAtelier();

            $resultat[] = [
                'id' => $abonnement->getId(),
                'abonnement' => $abonnement->getNom(),
                'montant' => $montant,
                'dateDebut' => $abonnement->getDateDebut()?->format('Y-m-d'),
                'dateExpiration' => $abonnement->getDateExpiration()?->format('Y-m-d'),
                'atelierId' => $atelier?->getId(),
                'atelier' => $atelier ? [
                    'id' => $atelier->getId(),
                    'name' => $atelier->getName(),
                    'email' => $atelier->getEmail(),
                ] : null,
                'statut' => $paye ? 'Payé' : 'En attente',
                'methode' => $paye ? $paiement->getMethode() : null,
                'datePaiement' => $paye
                    ? $paiement->getDatePaiement()?->format('Y-m-d H:i:s')
                    : null,
            ];
        }

        return $this->json([
            'success' => true,
            'paiements' => $resultat,
            'stats' => [
                'totalPaye' => round($totalPaye, 3),
                'totalAttente' => round($totalAttente, 3),
                'nombreAbonnements' => count($resultat),
            ],
        ]);
    }

    #[Route(
        '/{abonnementId}/confirmer',
        name: 'paiements_abonnements_confirmer',
        methods: ['POST']
    )]
    public function confirmer(
        int $abonnementId,
        Request $request,
        AbonnementRepository $abonnementRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $authError = $this->verifierAdmin();

        if ($authError) {
            return $authError;
        }

        $abonnement = $abonnementRepository->find($abonnementId);

        if (!$abonnement) {
            return $this->json([
                'success' => false,
                'message' => 'Abonnement introuvable.',
            ], 404);
        }

        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json([
                'success' => false,
                'message' => 'JSON invalide.',
            ], 400);
        }

        $methode = $data['methode'] ?? '';

        if (!in_array($methode, ['Espèces', 'Virement', 'Carte'], true)) {
            return $this->json([
                'success' => false,
                'message' => 'Choisissez une méthode de paiement valide.',
            ], 400);
        }

        $paiementRepository = $em->getRepository(PaiementAbonnement::class);

        $paiement = $paiementRepository->findOneBy(
            ['abonnement' => $abonnement],
            ['id' => 'DESC']
        );

        if ($paiement && $paiement->getStatut() === 'Payé') {
            return $this->json([
                'success' => false,
                'message' => 'Ce paiement est déjà confirmé.',
            ], 409);
        }

        if (!$paiement) {
            $paiement = new PaiementAbonnement();
            $paiement->setAbonnement($abonnement);
            $em->persist($paiement);
        }

        $paiement->setMontant((float) $abonnement->getPrix());
        $paiement->setMethode($methode);
        $paiement->setStatut('Payé');
        $paiement->setDatePaiement(new \DateTime());

        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Paiement confirmé avec succès.',
            'paiement' => [
                'id' => $paiement->getId(),
                'abonnementId' => $abonnement->getId(),
                'montant' => $paiement->getMontant(),
                'statut' => $paiement->getStatut(),
                'methode' => $paiement->getMethode(),
                'datePaiement' => $paiement->getDatePaiement()?->format('Y-m-d H:i:s'),
            ],
        ]);
    }
}
