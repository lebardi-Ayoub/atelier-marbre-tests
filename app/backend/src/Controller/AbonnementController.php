<?php

namespace App\Controller;

use App\Entity\Abonnement;
use App\Repository\AbonnementRepository;
use App\Repository\AtelierRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/abonnements')]
class AbonnementController extends AbstractController
{
    /**
     * GET /api/abonnements
     * Admin: Tous les abonnements. 
     * Atelier: Uniquement le sien.
     */
    #[Route('', name: 'app_abonnement_index', methods: ['GET'])]
    public function index(AbonnementRepository $repo): JsonResponse
    {
        $user = $this->getUser();
        $abonnements = [];

        if ($user) {
            if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
                $abonnements = $repo->findAllWithAtelier();
            } elseif (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
                $atelier = $user->getAtelier();
                $abonnements = $atelier ? $repo->findBy(['atelier' => $atelier], ['dateExpiration' => 'DESC']) : [];
            }
        }

        $result = [];
        foreach ($abonnements as $abonnement) {
            $result[] = $this->serializeAbonnement($abonnement);
        }

        return $this->json([
            'success' => true,
            'count' => count($result),
            'abonnements' => $result,
        ]);
    }

    /**
     * GET /api/abonnements/{id}
     */
    #[Route('/{id}', name: 'app_abonnement_show', methods: ['GET'])]
    public function show(int $id, AbonnementRepository $repo): JsonResponse
    {
        $user = $this->getUser();
        if (!$user) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        $abonnement = $repo->find($id);
        if (!$abonnement) {
            return $this->json(['success' => false, 'message' => 'Abonnement introuvable'], 404);
        }

        // Vérification d'accès (Ownership)
        if (!in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            if ($abonnement->getAtelier()?->getId() !== $user->getAtelier()?->getId()) {
                return $this->json(['success' => false, 'message' => 'Accès refusé à cet abonnement'], 403);
            }
        }

        return $this->json([
            'success' => true,
            'abonnement' => $this->serializeAbonnement($abonnement),
        ]);
    }

    /**
     * POST /api/abonnements/create
     * Admin uniquement.
     */
    #[Route('/create', name: 'app_abonnement_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $em,
        AtelierRepository $atelierRepo
    ): JsonResponse {
        if (!$this->getUser()) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        if (!$this->isGranted('ROLE_ADMIN')) {
            return $this->json(['success' => false, 'message' => 'Accès refusé : rôle administrateur requis'], 403);
        }

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            return $this->json(['success' => false, 'message' => 'JSON invalide'], 400);
        }

        $nom = trim((string) ($data['nom'] ?? ''));
        if ($nom === '') {
            return $this->json(['success' => false, 'message' => 'Le nom de l’abonnement est obligatoire'], 400);
        }

        if (!isset($data['prix']) || !is_numeric($data['prix'])) {
            return $this->json(['success' => false, 'message' => 'Le prix doit être un nombre valide'], 400);
        }

        $prix = (float) $data['prix'];
        if (!is_finite($prix) || $prix < 0) {
            return $this->json(['success' => false, 'message' => 'Le prix ne peut pas être négatif ou invalide'], 400);
        }

        $atelierId = $data['atelierId'] ?? $data['atelier'] ?? null;
        if (!is_numeric($atelierId) || (int) $atelierId <= 0) {
            return $this->json(['success' => false, 'message' => 'atelierId est obligatoire et doit être valide'], 400);
        }

        $atelier = $atelierRepo->find((int) $atelierId);
        if (!$atelier) {
            return $this->json(['success' => false, 'message' => 'Atelier introuvable', 'atelierId' => $atelierId], 404);
        }

        try {
            // 1. CALCUL AUTOMATIQUE DE LA DATE (15 ou 30 jours)
            $dateDebut = $this->parseDate($data['dateDebut'] ?? null);
            if (!$dateDebut) {
                $dateDebut = new \DateTime();
                $dateDebut->setTime(0, 0, 0);
            }

            $dateExpiration = $this->parseDate($data['dateExpiration'] ?? null);
            if (!$dateExpiration) {
                $dateExpiration = clone $dateDebut;
                // Si c'est le plan "Pro", on met 30 jours. Sinon (Starter), 15 jours.
                $duration = (strtolower($nom) === 'pro') ? '+30 days' : '+15 days';
                $dateExpiration->modify($duration);
            }
        } catch (\InvalidArgumentException $e) {
            return $this->json(['success' => false, 'message' => $e->getMessage()], 400);
        }

        if ($dateExpiration < $dateDebut) {
            return $this->json(['success' => false, 'message' => 'La date d’expiration doit être après la date de début'], 400);
        }

        $abonnement = new Abonnement();
        $abonnement->setNom($nom);
        $abonnement->setPrix($prix);
        $abonnement->setAtelier($atelier);
        $abonnement->setDateDebut($dateDebut);
        $abonnement->setDateExpiration($dateExpiration);

        $em->persist($abonnement);
        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Abonnement créé avec succès',
            'abonnement' => $this->serializeAbonnement($abonnement),
        ], 201);
    }

    /**
     * PUT /api/abonnements/{id}
     * Admin uniquement.
     */
    #[Route('/{id}', name: 'app_abonnement_update', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        AbonnementRepository $repo,
        AtelierRepository $atelierRepo,
        EntityManagerInterface $em
    ): JsonResponse {
        if (!$this->getUser()) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        if (!$this->isGranted('ROLE_ADMIN')) {
            return $this->json(['success' => false, 'message' => 'Accès refusé : rôle administrateur requis'], 403);
        }

        $abonnement = $repo->find($id);
        if (!$abonnement) {
            return $this->json(['success' => false, 'message' => 'Abonnement introuvable'], 404);
        }

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) {
            return $this->json(['success' => false, 'message' => 'JSON invalide'], 400);
        }

        if (array_key_exists('nom', $data)) {
            $nom = trim((string) $data['nom']);
            if ($nom === '') {
                return $this->json(['success' => false, 'message' => 'Le nom ne peut pas être vide'], 400);
            }
            $abonnement->setNom($nom);
        }

        if (array_key_exists('prix', $data)) {
            if (!is_numeric($data['prix'])) {
                return $this->json(['success' => false, 'message' => 'Le prix doit être un nombre valide'], 400);
            }
            $prix = (float) $data['prix'];
            if (!is_finite($prix) || $prix < 0) {
                return $this->json(['success' => false, 'message' => 'Le prix ne peut pas être négatif ou invalide'], 400);
            }
            $abonnement->setPrix($prix);
        }

        try {
            if (array_key_exists('dateDebut', $data)) {
                $abonnement->setDateDebut($this->parseDate($data['dateDebut']));
            }
            if (array_key_exists('dateExpiration', $data)) {
                $abonnement->setDateExpiration($this->parseDate($data['dateExpiration']));
            }
        } catch (\InvalidArgumentException $e) {
            return $this->json(['success' => false, 'message' => $e->getMessage()], 400);
        }

        if (
            $abonnement->getDateDebut() !== null &&
            $abonnement->getDateExpiration() !== null &&
            $abonnement->getDateExpiration() < $abonnement->getDateDebut()
        ) {
            return $this->json(['success' => false, 'message' => 'La date d’expiration doit être après la date de début'], 400);
        }

        if ($abonnement->getDateExpiration() !== null) {
            $today = new \DateTime();
            $today->setTime(0, 0, 0);
            if ($abonnement->getDateExpiration() < $today) {
                return $this->json(['success' => false, 'message' => 'La date d’expiration ne peut pas être dans le passé.'], 400);
            }
        }

        if (array_key_exists('atelierId', $data) || array_key_exists('atelier', $data)) {
            $atelierId = $data['atelierId'] ?? $data['atelier'] ?? null;
            if (!is_numeric($atelierId) || (int) $atelierId <= 0) {
                return $this->json(['success' => false, 'message' => 'atelierId invalide'], 400);
            }
            $atelier = $atelierRepo->find((int) $atelierId);
            if (!$atelier) {
                return $this->json(['success' => false, 'message' => 'Atelier introuvable'], 404);
            }
            $abonnement->setAtelier($atelier);
        }

        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Abonnement modifié avec succès',
            'abonnement' => $this->serializeAbonnement($abonnement),
        ]);
    }

    /**
     * DELETE /api/abonnements/{id}
     * Admin uniquement.
     */
    #[Route('/{id}', name: 'app_abonnement_delete', methods: ['DELETE'])]
    public function delete(int $id, AbonnementRepository $repo, EntityManagerInterface $em): JsonResponse
    {
        if (!$this->getUser()) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        if (!$this->isGranted('ROLE_ADMIN')) {
            return $this->json(['success' => false, 'message' => 'Accès refusé : rôle administrateur requis'], 403);
        }

        $abonnement = $repo->find($id);
        if (!$abonnement) {
            return $this->json(['success' => false, 'message' => 'Abonnement introuvable'], 404);
        }

        $em->remove($abonnement);
        $em->flush();

        return $this->json(['success' => true, 'message' => 'Abonnement supprimé avec succès']);
    }

    // ============================================================
    // HELPERS
    // ============================================================

    private function parseDate(mixed $value): ?\DateTime
    {
        if ($value === null || $value === '') {
            return null;
        }

        if (!is_string($value)) {
            throw new \InvalidArgumentException('Format de date invalide');
        }

        $date = \DateTime::createFromFormat('!Y-m-d', $value);
        $errors = \DateTime::getLastErrors();

        if (
            $date === false ||
            ($errors !== false && ($errors['warning_count'] > 0 || $errors['error_count'] > 0)) ||
            $date->format('Y-m-d') !== $value
        ) {
            throw new \InvalidArgumentException('Date invalide : utilisez le format YYYY-MM-DD');
        }

        return $date;
    }

    private function serializeAbonnement(Abonnement $abonnement): array
    {
        $atelier = $abonnement->getAtelier();
        $profileImage = null;

        // 👇 Njibou l'image mel l'ewwel user (s7eb l'atelier)
        if ($atelier) {
            $firstUser = $atelier->getUsers()->first();
            if ($firstUser) {
                $profileImage = $firstUser->getProfileImage();
            }
        }

        return [
            'id' => $abonnement->getId(),
            'nom' => $abonnement->getNom(),
            'prix' => $abonnement->getPrix(),
            'dateDebut' => $abonnement->getDateDebut() ? $abonnement->getDateDebut()->format('Y-m-d') : null,
            'dateExpiration' => $abonnement->getDateExpiration() ? $abonnement->getDateExpiration()->format('Y-m-d') : null,
            
            // Helpers pour le frontend
            'isExpired' => $abonnement->isExpired(),
            'daysLeft' => $abonnement->getDaysLeft(),

            'atelierId' => $atelier?->getId(),
            'atelier' => $atelier ? [
                'id' => $atelier->getId(),
                'name' => $atelier->getName(),
                'email' => $atelier->getEmail(),
                'profileImage' => $profileImage, // 👈 ZIDNA HEDHA (Bech tban fil tableau)
            ] : null,
        ];
    }
}