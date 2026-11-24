<?php

namespace App\Controller;

use App\Entity\Atelier;
use App\Entity\Client;
use App\Entity\Commande;
use App\Entity\Stock;
use App\Entity\Abonnement; // 👈 ZIDNA HEDHA
use App\Service\QrCodeGenerator;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\HttpFoundation\Response;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/commandes')]
class CommandeController extends AbstractController
{
    private EntityManagerInterface $entityManager;
    private QrCodeGenerator $qrCodeGenerator;
    private LoggerInterface $logger;

    public function __construct(
        EntityManagerInterface $entityManager,
        QrCodeGenerator $qrCodeGenerator,
        LoggerInterface $logger
    ) {
        $this->entityManager = $entityManager;
        $this->qrCodeGenerator = $qrCodeGenerator;
        $this->logger = $logger;
    }

    // ============================================================
    // URL HELPERS
    // ============================================================
    private function getBackendUrl(): string
    {
        return rtrim($_ENV['BACKEND_URL'] ?? 'http://localhost:8000', '/');
    }

    private function getFrontendUrl(): string
    {
        return rtrim($_ENV['FRONTEND_URL'] ?? 'http://localhost:5173', '/');
    }

    private function errorResponse(string $publicMessage, \Throwable $e): JsonResponse
    {
        if ($this->getParameter('kernel.debug')) {
            return $this->json([
                'success' => false,
                'error' => $publicMessage,
                'details' => $e->getMessage(),
            ], Response::HTTP_INTERNAL_SERVER_ERROR);
        }
        return $this->json([
            'success' => false,
            'error' => $publicMessage,
        ], Response::HTTP_INTERNAL_SERVER_ERROR);
    }

    // ============================================================
    // GET COMMANDES ACTIVES
    // ============================================================
    #[Route('', name: 'app_commandes_index', methods: ['GET'])]
    public function index(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'error' => 'Utilisateur non authentifié.'], Response::HTTP_UNAUTHORIZED);
        }

        $repository = $this->entityManager->getRepository(Commande::class);

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            $commandes = $repository->findBy(['archivedAt' => null], ['id' => 'DESC']);
        } elseif (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            $atelier = $user->getAtelier();

            if (!$atelier) {
                return $this->json(['success' => false, 'error' => 'Aucun atelier associé à cet utilisateur.'], Response::HTTP_BAD_REQUEST);
            }

            $commandes = $repository->findBy(['atelier' => $atelier, 'archivedAt' => null], ['id' => 'DESC']);
        } elseif (in_array('ROLE_CLIENT', $user->getRoles(), true)) {
            // L'client ychouf ken l'commandes mte3ou (b email)
            $commandes = $repository->findBy(['email' => $user->getEmail(), 'archivedAt' => null], ['id' => 'DESC']);
        } else {
            return $this->json(['success' => false, 'error' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        $result = [];
        foreach ($commandes as $commande) {
            $result[] = $this->commandeToArray($commande);
        }

        return $this->json([
            'success' => true,
            'count' => count($result),
            'commandes' => $result
        ]);
    }

    // ============================================================
    // HISTORIQUE
    // ============================================================
    #[Route('/historique', name: 'app_commandes_historique', methods: ['GET'])]
    public function historique(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'error' => 'Utilisateur non authentifié.'], Response::HTTP_UNAUTHORIZED);
        }

        $repository = $this->entityManager->getRepository(Commande::class);

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            $commandes = $repository->createQueryBuilder('c')
                ->where('c.archivedAt IS NOT NULL')
                ->orderBy('c.archivedAt', 'DESC')
                ->getQuery()
                ->getResult();
        } elseif (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            $atelier = $user->getAtelier();

            if (!$atelier) {
                return $this->json(['success' => false, 'error' => 'Aucun atelier associé.'], Response::HTTP_BAD_REQUEST);
            }

            $commandes = $repository->createQueryBuilder('c')
                ->where('c.atelier = :atelier')
                ->andWhere('c.archivedAt IS NOT NULL')
                ->setParameter('atelier', $atelier)
                ->orderBy('c.archivedAt', 'DESC')
                ->getQuery()
                ->getResult();
        } else {
            return $this->json(['success' => false, 'error' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        $grouped = [];
        foreach ($commandes as $commande) {
            $date = $commande->getArchivedAt() ? $commande->getArchivedAt()->format('Y-m-d') : 'unknown';
            if (!isset($grouped[$date])) $grouped[$date] = [];
            $grouped[$date][] = $this->commandeToArray($commande);
        }

        return $this->json([
            'success' => true,
            'count' => count($commandes),
            'historique' => $grouped
        ]);
    }

    // ============================================================
    // CREATE COMMANDE (Admin/Atelier only + Abonnement Check)
    // ============================================================
    #[Route('', name: 'app_commandes_create', methods: ['POST'])]
    public function create(Request $request): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'error' => 'Utilisateur non authentifié.'], Response::HTTP_UNAUTHORIZED);
        }

        // Seuls Admin/Atelier peuvent créer
        if (!in_array('ROLE_ADMIN', $user->getRoles(), true) && !in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            return $this->json(['success' => false, 'error' => 'Vous n\'avez pas le droit de créer une commande.'], Response::HTTP_FORBIDDEN);
        }

        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json(['success' => false, 'error' => 'Données JSON invalides.'], Response::HTTP_BAD_REQUEST);
        }

        $atelier = $this->resolveAtelier($user, $data);

        if (!$atelier instanceof Atelier) {
            return $this->json(['success' => false, 'error' => 'Atelier introuvable.'], Response::HTTP_BAD_REQUEST);
        }

        // ========================================================
        // 👇 VERIFICATION DE L'ABONNEMENT
        // ========================================================
        $abonnementRepository = $this->entityManager->getRepository(Abonnement::class);
        
        // On cherche l'abonnement le plus récent de cet atelier
        $abonnement = $abonnementRepository->findOneBy(
            ['atelier' => $atelier],
            ['dateExpiration' => 'DESC']
        );

        if (!$abonnement || $abonnement->isExpired()) {
            return $this->json([
                'success' => false,
                'error' => 'Votre abonnement a expiré. Veuillez contacter l\'administrateur pour le renouveler avant de créer une commande.'
            ], Response::HTTP_FORBIDDEN); // 403 Forbidden
        }
        // ========================================================

        $clientName = $this->nullableString($data['clientName'] ?? null);
        $phone = $this->nullableString($data['phone'] ?? null);
        $adresse = $this->nullableString($data['adresse'] ?? null);
        $email = $this->nullableString($data['email'] ?? null);

        if (!$clientName) return $this->json(['success' => false, 'error' => 'Le nom du client est obligatoire.'], Response::HTTP_BAD_REQUEST);
        if (!$phone) return $this->json(['success' => false, 'error' => 'Le numéro de téléphone du client est obligatoire.'], Response::HTTP_BAD_REQUEST);
        if (!$adresse) return $this->json(['success' => false, 'error' => 'L’adresse du client est obligatoire.'], Response::HTTP_BAD_REQUEST);

        $clientRepository = $this->entityManager->getRepository(Client::class);
        $client = null;

        if (isset($data['clientId']) && $data['clientId'] !== '' && $data['clientId'] !== null) {
            $client = $clientRepository->find((int) $data['clientId']);

            if (!$client instanceof Client) return $this->json(['success' => false, 'error' => 'Client introuvable.'], Response::HTTP_BAD_REQUEST);
            if ($client->getAtelier()?->getId() !== $atelier->getId()) return $this->json(['success' => false, 'error' => 'Ce client n’appartient pas à cet atelier.'], Response::HTTP_FORBIDDEN);
        }

        if (!$client instanceof Client) {
            $client = $clientRepository->findOneBy(['phone' => $phone, 'atelier' => $atelier]);
            if ($client instanceof Client) {
                $client->setName($clientName);
                $client->setAdresse($adresse);
            }
        }

        if (!$client instanceof Client) {
            $client = new Client();
            $client->setName($clientName);
            $client->setPhone($phone);
            $client->setAdresse($adresse);
            $client->setAtelier($atelier);
            $this->entityManager->persist($client);
        }

        $commande = new Commande();
        $commande->setClient($client);
        $commande->setClientName($clientName);
        $commande->setPhone($phone);
        $commande->setEmail($email);
        $commande->setAdresse($adresse);

        $reference = $this->nullableString($data['reference'] ?? null);
        if (!$reference) {
            $reference = 'CMD-' . date('Ymd-His') . '-' . strtoupper(substr(bin2hex(random_bytes(4)), 0, 8));
        }
        $commande->setReference($reference);

        if (!empty($data['date'])) {
            try { $commande->setDate(new \DateTime($data['date'])); } catch (\Throwable $e) { return $this->json(['success' => false, 'error' => 'Date de commande invalide.'], Response::HTTP_BAD_REQUEST); }
        } else {
            $commande->setDate(new \DateTime());
        }

        if (!empty($data['livraison'])) {
            try { $commande->setLivraison(new \DateTime($data['livraison'])); } catch (\Throwable $e) { return $this->json(['success' => false, 'error' => 'Date de livraison invalide.'], Response::HTTP_BAD_REQUEST); }
        }

        $commande->setTypeProjet($this->nullableString($data['typeProjet'] ?? null) ?? 'Cuisine');

        $longueur = $this->toFloat($data['longueur'] ?? 0);
        $largeur = $this->toFloat($data['largeur'] ?? 0);
        $quantite = $this->toInt($data['quantite'] ?? 1);

        if ($longueur <= 0) return $this->json(['success' => false, 'error' => 'La longueur doit être supérieure à 0.'], Response::HTTP_BAD_REQUEST);
        if ($largeur <= 0) return $this->json(['success' => false, 'error' => 'La largeur doit être supérieure à 0.'], Response::HTTP_BAD_REQUEST);
        if ($quantite <= 0) return $this->json(['success' => false, 'error' => 'La quantité doit être supérieure à 0.'], Response::HTTP_BAD_REQUEST);

        $commande->setLongueur($longueur);
        $commande->setLargeur($largeur);
        $commande->setQuantite($quantite);

        $surface = ($longueur * $largeur * $quantite) / 10000;
        if (isset($data['surface']) && $this->toFloat($data['surface']) > 0) {
            $surface = $this->toFloat($data['surface']);
        }
        $commande->setSurface($surface);

        $typeMarbre = $this->nullableString($data['typeMarbre'] ?? $data['marbre'] ?? null);
        if (!$typeMarbre) return $this->json(['success' => false, 'error' => 'Le type de marbre est obligatoire.'], Response::HTTP_BAD_REQUEST);
        $commande->setTypeMarbre($typeMarbre);

        $commande->setFinition($this->nullableString($data['finition'] ?? null) ?? 'Poli');

        $stock = null;
        if (isset($data['stockId']) && $data['stockId'] !== '' && $data['stockId'] !== null) {
            $stock = $this->entityManager->getRepository(Stock::class)->find((int) $data['stockId']);
            if (!$stock instanceof Stock) return $this->json(['success' => false, 'error' => 'Stock introuvable.'], Response::HTTP_BAD_REQUEST);
            if ($stock->getAtelier()?->getId() !== $atelier->getId()) return $this->json(['success' => false, 'error' => 'Ce stock n’appartient pas à cet atelier.'], Response::HTTP_FORBIDDEN);

            $surfaceDisponible = $this->toFloat($stock->getSurfaceDisponible());
            if ($surfaceDisponible < $surface) {
                return $this->json(['success' => false, 'error' => 'Stock insuffisant.', 'surfaceDemandee' => $surface, 'surfaceDisponible' => $surfaceDisponible], Response::HTTP_BAD_REQUEST);
            }
            $commande->setStock($stock);
        }

        $prixM2 = $this->toFloat($data['prixM2'] ?? 0);
        $remise = $this->toFloat($data['remise'] ?? 0);
        if ($prixM2 < 0) return $this->json(['success' => false, 'error' => 'Le prix/m² est invalide.'], Response::HTTP_BAD_REQUEST);
        if ($remise < 0) return $this->json(['success' => false, 'error' => 'La remise est invalide.'], Response::HTTP_BAD_REQUEST);

        if (isset($data['totalPrice'])) {
            $totalPrice = $this->toFloat($data['totalPrice']);
        } elseif (isset($data['prix'])) {
            $totalPrice = $this->toFloat($data['prix']);
        } else {
            $totalPrice = ($surface * $prixM2) - $remise;
        }
        if ($totalPrice < 0) $totalPrice = 0;

        $commande->setPrixM2($prixM2);
        $commande->setRemise($remise);
        $commande->setTotalPrice($totalPrice);

        $advance = $this->toFloat($data['advance'] ?? 0);
        if ($advance < 0) return $this->json(['success' => false, 'error' => 'L’avance ne peut pas être négative.'], Response::HTTP_BAD_REQUEST);
        if ($advance > $totalPrice) return $this->json(['success' => false, 'error' => 'L’avance ne peut pas dépasser le prix total.'], Response::HTTP_BAD_REQUEST);
        $commande->setAdvance($advance);

        $commande->setStatut($this->nullableString($data['statut'] ?? null) ?? 'En attente');
        $commande->setNotes($this->nullableString($data['notes'] ?? null));

        if (isset($data['schemaDessin'])) {
            $schema = $this->normalizeSchema($data['schemaDessin']);
            if ($schema !== null) $commande->setSchemaDessin($schema);
        }

        $commande->setAtelier($atelier);

        do {
            $qrToken = bin2hex(random_bytes(16));
            $existing = $this->entityManager->getRepository(Commande::class)->findOneBy(['qrToken' => $qrToken]);
        } while ($existing !== null);
        $commande->setQrToken($qrToken);

        $connection = $this->entityManager->getConnection();
        $connection->beginTransaction();

        try {
            if ($client->getId() === null) $this->entityManager->persist($client);
            $this->entityManager->persist($commande);
            $this->entityManager->flush();

            if ($stock instanceof Stock) {
                $surfaceDisponible = $this->toFloat($stock->getSurfaceDisponible());
                $surfaceUtilisee = $this->toFloat($stock->getSurfaceUtilisee());
                $stock->setSurfaceDisponible(max(0, $surfaceDisponible - $surface));
                $stock->setSurfaceUtilisee($surfaceUtilisee + $surface);
                $this->entityManager->flush();
            }

            $trackingUrl = $this->getFrontendUrl() . '/tracking/' . $qrToken;
            $qrDirectory = $this->getParameter('kernel.project_dir') . '/public/uploads/qrcodes';

            if (!is_dir($qrDirectory)) {
                if (!mkdir($qrDirectory, 0755, true) && !is_dir($qrDirectory)) {
                    throw new \RuntimeException('Impossible de créer le dossier QR Code.');
                }
            }

            $qrFileName = 'commande_' . $commande->getId() . '_' . $qrToken . '.png';
            $qrFullPath = $qrDirectory . DIRECTORY_SEPARATOR . $qrFileName;

            $this->qrCodeGenerator->generate($trackingUrl, $qrFullPath);

            $commande->setQrCode('/uploads/qrcodes/' . $qrFileName);
            $this->entityManager->flush();
            $connection->commit();
        } catch (\Throwable $e) {
            if ($connection->isTransactionActive()) $connection->rollBack();
            $this->logger->error('Erreur création commande', ['exception' => $e, 'user_id' => $user->getId(), 'atelier_id' => $atelier->getId()]);
            return $this->errorResponse('Erreur lors de la création de la commande.', $e);
        }

        return $this->json([
            'success' => true,
            'message' => 'Commande créée avec succès.',
            'commande' => $this->commandeToArray($commande),
            'client' => ['id' => $client->getId(), 'name' => $client->getName(), 'phone' => $client->getPhone(), 'adresse' => $client->getAdresse()],
            'trackingUrl' => $this->getFrontendUrl() . '/tracking/' . $commande->getQrToken(),
        ], Response::HTTP_CREATED);
    }

    // ============================================================
    // GET ONE
    // ============================================================
    #[Route('/{id}', name: 'app_commandes_show', methods: ['GET'])]
    public function show(int $id): JsonResponse
    {
        $commande = $this->entityManager->getRepository(Commande::class)->find($id);

        if (!$commande) return $this->json(['success' => false, 'error' => 'Commande introuvable.'], Response::HTTP_NOT_FOUND);
        if (!$this->canAccessCommande($commande)) return $this->json(['success' => false, 'error' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);

        return $this->json(['success' => true, 'commande' => $this->commandeToArray($commande)]);
    }

    // ============================================================
    // UPDATE (Admin/Atelier only)
    // ============================================================
    #[Route('/{id}', name: 'app_commandes_update', methods: ['PUT', 'PATCH'])]
    public function update(int $id, Request $request): JsonResponse
    {
        $user = $this->getUser();
        
        if (!in_array('ROLE_ADMIN', $user->getRoles(), true) && !in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            return $this->json(['success' => false, 'error' => 'Vous n\'avez pas le droit de modifier une commande.'], Response::HTTP_FORBIDDEN);
        }

        $commande = $this->entityManager->getRepository(Commande::class)->find($id);
        if (!$commande) return $this->json(['success' => false, 'error' => 'Commande introuvable.'], Response::HTTP_NOT_FOUND);
        if (!$this->canAccessCommande($commande)) return $this->json(['success' => false, 'error' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);

        $data = json_decode($request->getContent(), true);
        if (!is_array($data)) return $this->json(['success' => false, 'error' => 'JSON invalide.'], Response::HTTP_BAD_REQUEST);

        if (array_key_exists('clientName', $data) || array_key_exists('phone', $data) || array_key_exists('adresse', $data)) {
            $client = $commande->getClient();
            $newName = array_key_exists('clientName', $data) ? $this->nullableString($data['clientName']) : $commande->getClientName();
            $newPhone = array_key_exists('phone', $data) ? $this->nullableString($data['phone']) : $commande->getPhone();
            $newAdresse = array_key_exists('adresse', $data) ? $this->nullableString($data['adresse']) : $commande->getAdresse();

            if ($newName !== null) $commande->setClientName($newName);
            if ($newPhone !== null) $commande->setPhone($newPhone);
            if (array_key_exists('adresse', $data)) $commande->setAdresse($newAdresse);

            if ($client instanceof Client) {
                if ($newName !== null) $client->setName($newName);
                if ($newPhone !== null) {
                    $existingClient = $this->entityManager->getRepository(Client::class)->findOneBy(['phone' => $newPhone, 'atelier' => $commande->getAtelier()]);
                    if ($existingClient instanceof Client && $existingClient->getId() !== $client->getId()) {
                        return $this->json(['success' => false, 'error' => 'Ce numéro est déjà utilisé par un autre client de votre atelier.'], Response::HTTP_BAD_REQUEST);
                    }
                    $client->setPhone($newPhone);
                }
                $client->setAdresse($newAdresse);
            }
        }

        if (array_key_exists('email', $data)) $commande->setEmail($this->nullableString($data['email']));
        if (array_key_exists('typeProjet', $data)) $commande->setTypeProjet($this->nullableString($data['typeProjet']));

        if (array_key_exists('typeMarbre', $data) || array_key_exists('marbre', $data)) {
            $typeMarbre = $this->nullableString($data['typeMarbre'] ?? $data['marbre']);
            if ($typeMarbre === null) return $this->json(['success' => false, 'error' => 'Le type de marbre ne peut pas être vide.'], Response::HTTP_BAD_REQUEST);
            $commande->setTypeMarbre($typeMarbre);
        }

        if (array_key_exists('finition', $data)) $commande->setFinition($this->nullableString($data['finition']));
        if (array_key_exists('statut', $data)) {
            $statut = $this->nullableString($data['statut']);
            if ($statut !== null) $commande->setStatut($statut);
        }
        if (array_key_exists('notes', $data)) $commande->setNotes($this->nullableString($data['notes']));

        if (array_key_exists('advance', $data)) {
            $advance = $this->toFloat($data['advance']);
            if ($advance < 0 || $advance > $commande->getTotalPrice()) return $this->json(['success' => false, 'error' => 'Montant d’avance invalide.'], Response::HTTP_BAD_REQUEST);
            $commande->setAdvance($advance);
        }

        if (array_key_exists('livraison', $data)) {
            if ($data['livraison'] === null || $data['livraison'] === '') {
                $commande->setLivraison(null);
            } else {
                try { $commande->setLivraison(new \DateTime($data['livraison'])); } catch (\Throwable $e) { return $this->json(['success' => false, 'error' => 'Date de livraison invalide.'], Response::HTTP_BAD_REQUEST); }
            }
        }

        if (array_key_exists('schemaDessin', $data)) {
            $schema = $this->normalizeSchema($data['schemaDessin']);
            if ($schema !== null) $commande->setSchemaDessin($schema);
        }

        try {
            $this->entityManager->flush();
        } catch (\Throwable $e) {
            $this->logger->error('Erreur update commande', ['exception' => $e, 'commande_id' => $commande->getId(), 'user_id' => $this->getUser()?->getId()]);
            return $this->errorResponse('Erreur lors de la modification.', $e);
        }

        return $this->json(['success' => true, 'message' => 'Commande modifiée avec succès.', 'commande' => $this->commandeToArray($commande)]);
    }

    // ============================================================
    // DELETE / ARCHIVE (Admin/Atelier only)
    // ============================================================
    #[Route('/{id}', name: 'app_commandes_delete', methods: ['DELETE'])]
    public function delete(int $id): JsonResponse
    {
        $user = $this->getUser();

        if (!in_array('ROLE_ADMIN', $user->getRoles(), true) && !in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            return $this->json(['success' => false, 'error' => 'Vous n\'avez pas le droit de supprimer une commande.'], Response::HTTP_FORBIDDEN);
        }

        $commande = $this->entityManager->getRepository(Commande::class)->find($id);
        if (!$commande) return $this->json(['success' => false, 'error' => 'Commande introuvable.'], Response::HTTP_NOT_FOUND);
        if (!$this->canAccessCommande($commande)) return $this->json(['success' => false, 'error' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);

        $commande->setArchivedAt(new \DateTimeImmutable());

        try {
            $this->entityManager->flush();
        } catch (\Throwable $e) {
            $this->logger->error('Erreur archivage commande', ['exception' => $e, 'commande_id' => $commande->getId()]);
            return $this->errorResponse('Erreur lors de l’archivage.', $e);
        }

        return $this->json(['success' => true, 'message' => 'Commande archivée avec succès.']);
    }

    // ============================================================
    // ARCHIVE ALL
    // ============================================================
    #[Route('/archive-all', name: 'app_commandes_archive_all', methods: ['POST'])]
    public function archiveAll(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) return $this->json(['success' => false, 'error' => 'Non authentifié.'], Response::HTTP_UNAUTHORIZED);

        $repository = $this->entityManager->getRepository(Commande::class);

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            $commandes = $repository->findBy(['archivedAt' => null]);
        } elseif (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            $atelier = $user->getAtelier();
            if (!$atelier) return $this->json(['success' => false, 'error' => 'Atelier introuvable.'], Response::HTTP_BAD_REQUEST);
            $commandes = $repository->findBy(['atelier' => $atelier, 'archivedAt' => null]);
        } else {
            return $this->json(['success' => false, 'error' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);
        }

        $count = 0;
        foreach ($commandes as $commande) {
            $commande->setArchivedAt(new \DateTimeImmutable());
            $count++;
        }

        $this->entityManager->flush();
        return $this->json(['success' => true, 'message' => "$count commande(s) archivée(s).", 'count' => $count]);
    }

    // ============================================================
    // PUBLIC TRACKING
    // ============================================================
    #[Route('/tracking/{token}', name: 'app_commandes_tracking', methods: ['GET'])]
    public function tracking(string $token): JsonResponse
    {
        $commande = $this->entityManager->getRepository(Commande::class)->findOneBy(['qrToken' => $token]);

        if (!$commande) {
            return $this->json(['success' => false, 'error' => 'Commande introuvable.'], Response::HTTP_NOT_FOUND);
        }

        return $this->json(['success' => true, 'commande' => $this->commandeToTrackingArray($commande)]);
    }

    // ============================================================
    // REGENERATE QR
    // ============================================================
    #[Route('/{id}/regenerate-qr', name: 'app_commandes_regenerate_qr', methods: ['POST'])]
    public function regenerateQr(int $id): JsonResponse
    {
        $commande = $this->entityManager->getRepository(Commande::class)->find($id);
        if (!$commande) return $this->json(['success' => false, 'error' => 'Commande introuvable.'], Response::HTTP_NOT_FOUND);
        if (!$this->canAccessCommande($commande)) return $this->json(['success' => false, 'error' => 'Accès refusé.'], Response::HTTP_FORBIDDEN);

        try {
            $token = bin2hex(random_bytes(16));
            $commande->setQrToken($token);
            $trackingUrl = $this->getFrontendUrl() . '/tracking/' . $token;
            $qrDirectory = $this->getParameter('kernel.project_dir') . '/public/uploads/qrcodes';

            if (!is_dir($qrDirectory)) {
                if (!mkdir($qrDirectory, 0755, true) && !is_dir($qrDirectory)) {
                    throw new \RuntimeException('Impossible de créer le dossier QR Code.');
                }
            }

            $fileName = 'commande_' . $commande->getId() . '_' . $token . '.png';
            $fullPath = $qrDirectory . DIRECTORY_SEPARATOR . $fileName;
            $this->qrCodeGenerator->generate($trackingUrl, $fullPath);
            $commande->setQrCode('/uploads/qrcodes/' . $fileName);
            $this->entityManager->flush();
        } catch (\Throwable $e) {
            $this->logger->error('Erreur régénération QR', ['exception' => $e, 'commande_id' => $commande->getId()]);
            return $this->errorResponse('Impossible de régénérer le QR Code.', $e);
        }

        return $this->json(['success' => true, 'message' => 'QR Code régénéré avec succès.', 'qrCode' => $commande->getQrCode(), 'trackingUrl' => $trackingUrl]);
    }

    // ============================================================
    // HELPERS
    // ============================================================
    private function normalizeSchema(mixed $raw): ?array
    {
        if ($raw === null) return null;
        if (is_array($raw)) return $raw;
        if (is_object($raw)) {
            $decoded = json_decode(json_encode($raw, JSON_UNESCAPED_UNICODE), true);
            return is_array($decoded) ? $decoded : null;
        }
        if (is_string($raw) && trim($raw) !== '') {
            $decoded = json_decode($raw, true);
            return is_array($decoded) ? $decoded : null;
        }
        return null;
    }

    private function commandeToArray(Commande $commande): array
    {
        $atelier = $commande->getAtelier();
        $stock = $commande->getStock();
        $client = $commande->getClient();
        $qrCode = $commande->getQrCode();
        $qrUrl = $qrCode ? $this->getBackendUrl() . $qrCode : null;
        $trackingUrl = $commande->getQrToken() ? $this->getFrontendUrl() . '/tracking/' . $commande->getQrToken() : null;

        return [
            'id' => $commande->getId(),
            'reference' => $commande->getReference(),
            'clientId' => $client?->getId(),
            'clientName' => $commande->getClientName(),
            'phone' => $commande->getPhone(),
            'email' => $commande->getEmail(),
            'adresse' => $commande->getAdresse(),
            'client' => $client ? ['id' => $client->getId(), 'name' => $client->getName(), 'phone' => $client->getPhone(), 'adresse' => $client->getAdresse()] : null,
            'typeProjet' => $commande->getTypeProjet(),
            'longueur' => $commande->getLongueur(),
            'largeur' => $commande->getLargeur(),
            'quantite' => $commande->getQuantite(),
            'surface' => $commande->getSurface(),
            'typeMarbre' => $commande->getTypeMarbre(),
            'marbre' => $commande->getTypeMarbre(),
            'finition' => $commande->getFinition(),
            'prixM2' => $commande->getPrixM2(),
            'prix' => $commande->getTotalPrice(),
            'totalPrice' => $commande->getTotalPrice(),
            'remise' => $commande->getRemise(),
            'advance' => $commande->getAdvance(),
            'reste' => $commande->getReste(),
            'statut' => $commande->getStatut(),
            'notes' => $commande->getNotes(),
            'date' => $commande->getDate()?->format('Y-m-d'),
            'livraison' => $commande->getLivraison()?->format('Y-m-d'),
            'createdAt' => $commande->getCreatedAt()->format('Y-m-d H:i:s'),
            'archivedAt' => $commande->getArchivedAt()?->format('Y-m-d H:i:s'),
            'qrToken' => $commande->getQrToken(),
            'qrCode' => $qrCode,
            'qrCodeUrl' => $qrUrl,
            'trackingUrl' => $trackingUrl,
            'schemaDessin' => $commande->getSchemaDessin(),
            'atelierId' => $atelier?->getId(),
            'atelierName' => $atelier?->getName(),
            'atelierIsOpen' => $atelier?->isOpen(), // 👈 ZIDNA HEDHA (Bech l'client ychouf statut l'atelier)
            'stockId' => $stock?->getId(),
            'stock' => $stock ? ['id' => $stock->getId(), 'typeMarbre' => $stock->getTypeMarbre(), 'surfaceDisponible' => $stock->getSurfaceDisponible(), 'surfaceUtilisee' => $stock->getSurfaceUtilisee(), 'prixUnitaire' => $stock->getPrixUnitaire()] : null,
        ];
    }

    private function commandeToTrackingArray(Commande $commande): array
    {
        $trackingUrl = $this->getFrontendUrl() . '/tracking/' . $commande->getQrToken();
        $atelier = $commande->getAtelier();

        return [
            'id' => $commande->getId(),
            'reference' => $commande->getReference(),
            'clientName' => $commande->getClientName(),
            'phone' => $commande->getPhone(),
            'adresse' => $commande->getAdresse(),
            'typeProjet' => $commande->getTypeProjet(),
            'typeMarbre' => $commande->getTypeMarbre(),
            'finition' => $commande->getFinition(),
            'longueur' => $commande->getLongueur(),
            'largeur' => $commande->getLargeur(),
            'quantite' => $commande->getQuantite(),
            'surface' => $commande->getSurface(),
            'prixM2' => $commande->getPrixM2(),
            'totalPrice' => $commande->getTotalPrice(),
            'advance' => $commande->getAdvance(),
            'reste' => $commande->getReste(),
            'statut' => $commande->getStatut(),
            'notes' => $commande->getNotes(),
            'date' => $commande->getDate()?->format('Y-m-d'),
            'livraison' => $commande->getLivraison()?->format('Y-m-d'),
            'schemaDessin' => $commande->getSchemaDessin(),
            'trackingUrl' => $trackingUrl,
            'atelier' => $atelier ? ['id' => $atelier->getId(), 'name' => $atelier->getName(), 'phone' => $atelier->getPhone(), 'adresse' => $atelier->getAdresse(), 'isOpen' => $atelier->isOpen()] : null,
        ];
    }

    private function canAccessCommande(Commande $commande): bool
    {
        $user = $this->getUser();
        if (!$user) return false;

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) return true;

        if (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            $userAtelier = $user->getAtelier();
            return $userAtelier instanceof Atelier && $commande->getAtelier()?->getId() === $userAtelier->getId();
        }

        if (in_array('ROLE_CLIENT', $user->getRoles(), true)) {
            return $commande->getEmail() === $user->getEmail();
        }

        return false;
    }

    private function resolveAtelier(object $user, array $data): ?Atelier
    {
        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            if (isset($data['atelierId']) && $data['atelierId'] !== '' && $data['atelierId'] !== null) {
                return $this->entityManager->getRepository(Atelier::class)->find((int) $data['atelierId']);
            }
            return null;
        }
        if (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            return $user->getAtelier();
        }
        return null;
    }

    private function nullableString(mixed $value): ?string
    {
        if ($value === null) return null;
        if (is_array($value) || is_object($value)) return null;
        $value = trim((string) $value);
        return $value === '' ? null : $value;
    }

    private function toFloat(mixed $value): float
    {
        if ($value === null || $value === '') return 0.0;
        if (is_string($value)) $value = str_replace(',', '.', trim($value));
        return (float) $value;
    }

    private function toInt(mixed $value): int
    {
        if ($value === null || $value === '') return 0;
        return (int) $value;
    }
}