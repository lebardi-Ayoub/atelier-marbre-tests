<?php

namespace App\Controller;

use App\Entity\Client;
use App\Entity\Commande;
use App\Repository\ClientRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/clients')]
class ClientController extends AbstractController
{
    // =========================================================
    // GET /api/clients
    // =========================================================
    #[Route('', name: 'app_client_index', methods: ['GET'])]
    public function index(ClientRepository $repo): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'success' => false,
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            $clients = $repo->findAll();
        } else {
            $atelier = $user->getAtelier();

            if (!$atelier) {
                return $this->json([
                    'success' => false,
                    'message' => 'Aucun atelier associé à cet utilisateur'
                ], 403);
            }

            $clients = $repo->findBy(['atelier' => $atelier->getId()]);
        }

        $data = [];
        foreach ($clients as $client) {
            // N+1 FIX: on ne charge PAS les commandes dans la liste.
            // commandesCount via ->count() (COUNT query, léger).
            $data[] = $this->serializeClient($client, false);
        }

        return $this->json([
            'success' => true,
            'count' => count($data),
            'clients' => $data
        ]);
    }


    // =========================================================
    // GET /api/clients/{id}
    // =========================================================
    #[Route('/{id}', name: 'app_client_show', methods: ['GET'])]
    public function show(int $id, ClientRepository $repo): JsonResponse
    {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'success' => false,
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        $client = $repo->find($id);

        if (!$client) {
            return $this->json([
                'success' => false,
                'message' => 'Client introuvable'
            ], 404);
        }

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            return $this->json([
                'success' => true,
                'client' => $this->serializeClient($client, true)
            ]);
        }

        $atelier = $user->getAtelier();

        if (!$atelier) {
            return $this->json([
                'success' => false,
                'message' => 'Aucun atelier associé à cet utilisateur'
            ], 403);
        }

        if (
            !$client->getAtelier() ||
            $client->getAtelier()->getId() !== $atelier->getId()
        ) {
            return $this->json([
                'success' => false,
                'message' => 'Accès refusé à ce client'
            ], 403);
        }

        return $this->json([
            'success' => true,
            'client' => $this->serializeClient($client, true)
        ]);
    }


    // =========================================================
    // POST /api/clients
    // =========================================================
    #[Route('', name: 'app_client_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $em,
        ClientRepository $repo
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'success' => false,
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            return $this->json([
                'success' => false,
                'message' => 'La création de clients est réservée aux ateliers'
            ], 403);
        }

        $atelier = $user->getAtelier();

        if (!$atelier) {
            return $this->json([
                'success' => false,
                'message' => 'Aucun atelier associé à cet utilisateur'
            ], 403);
        }

        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json([
                'success' => false,
                'message' => 'JSON invalide'
            ], 400);
        }

        $name = trim((string) ($data['name'] ?? ''));
        $phone = trim((string) ($data['phone'] ?? ''));
        $adresse = trim((string) ($data['adresse'] ?? ''));

        if ($name === '') {
            return $this->json([
                'success' => false,
                'message' => 'Le nom est obligatoire'
            ], 400);
        }

        if ($phone === '') {
            return $this->json([
                'success' => false,
                'message' => 'Le téléphone est obligatoire'
            ], 400);
        }

        if ($adresse === '') {
            return $this->json([
                'success' => false,
                'message' => 'L’adresse est obligatoire'
            ], 400);
        }

        // =========================================================
        // PHONE UNIQUE — SCOPED PER ATELIER (multi-tenant FIX)
        // =========================================================
        $existing = $repo->findOneBy([
            'phone' => $phone,
            'atelier' => $atelier,
        ]);

        if ($existing) {
            return $this->json([
                'success' => false,
                'message' => 'Ce numéro de téléphone existe déjà dans votre atelier'
            ], 409);
        }

        $client = new Client();
        $client->setName($name);
        $client->setPhone($phone);
        $client->setAdresse($adresse);
        $client->setAtelier($atelier);

        $em->persist($client);
        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Client créé avec succès',
            'client' => $this->serializeClient($client, true)
        ], 201);
    }


    // =========================================================
    // PUT /api/clients/{id}
    // =========================================================
    #[Route('/{id}', name: 'app_client_update', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        ClientRepository $repo,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'success' => false,
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        $client = $repo->find($id);

        if (!$client) {
            return $this->json([
                'success' => false,
                'message' => 'Client introuvable'
            ], 404);
        }

        if (!in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            $atelier = $user->getAtelier();

            if (!$atelier) {
                return $this->json([
                    'success' => false,
                    'message' => 'Aucun atelier associé à cet utilisateur'
                ], 403);
            }

            if (
                !$client->getAtelier() ||
                $client->getAtelier()->getId() !== $atelier->getId()
            ) {
                return $this->json([
                    'success' => false,
                    'message' => 'Accès refusé à ce client'
                ], 403);
            }
        }

        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json([
                'success' => false,
                'message' => 'JSON invalide'
            ], 400);
        }

        if (array_key_exists('name', $data)) {
            $name = trim((string) $data['name']);

            if ($name === '') {
                return $this->json([
                    'success' => false,
                    'message' => 'Le nom ne peut pas être vide'
                ], 400);
            }

            $client->setName($name);
        }

        if (array_key_exists('phone', $data)) {
            $phone = trim((string) $data['phone']);

            if ($phone === '') {
                return $this->json([
                    'success' => false,
                    'message' => 'Le téléphone ne peut pas être vide'
                ], 400);
            }

            // =========================================================
            // PHONE UNIQUE — SCOPED PER ATELIER (multi-tenant FIX)
            // =========================================================
            $existing = $repo->findOneBy([
                'phone' => $phone,
                'atelier' => $client->getAtelier(),
            ]);

            if ($existing && $existing->getId() !== $client->getId()) {
                return $this->json([
                    'success' => false,
                    'message' => 'Ce numéro de téléphone existe déjà dans votre atelier'
                ], 409);
            }

            $client->setPhone($phone);
        }

        if (array_key_exists('adresse', $data)) {
            $adresse = trim((string) $data['adresse']);

            if ($adresse === '') {
                return $this->json([
                    'success' => false,
                    'message' => 'L’adresse ne peut pas être vide'
                ], 400);
            }

            $client->setAdresse($adresse);
        }

        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Client modifié avec succès',
            'client' => $this->serializeClient($client, true)
        ]);
    }


    // =========================================================
    // DELETE /api/clients/{id}
    // =========================================================
    #[Route('/{id}', name: 'app_client_delete', methods: ['DELETE'])]
    public function delete(
        int $id,
        ClientRepository $repo,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json([
                'success' => false,
                'message' => 'Utilisateur non authentifié'
            ], 401);
        }

        $client = $repo->find($id);

        if (!$client) {
            return $this->json([
                'success' => false,
                'message' => 'Client introuvable'
            ], 404);
        }

        if (!in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            $atelier = $user->getAtelier();

            if (!$atelier) {
                return $this->json([
                    'success' => false,
                    'message' => 'Aucun atelier associé à cet utilisateur'
                ], 403);
            }

            if (
                !$client->getAtelier() ||
                $client->getAtelier()->getId() !== $atelier->getId()
            ) {
                return $this->json([
                    'success' => false,
                    'message' => 'Accès refusé à ce client'
                ], 403);
            }
        }

        // =========================================================
        // FK CHECK — matna77ich client 3andou commandes
        // (e7tiyatan: FK el DB ma3andhach ON DELETE CASCADE)
        // =========================================================
        if ($client->getCommandes()->count() > 0) {
            return $this->json([
                'success' => false,
                'message' => 'Impossible de supprimer : ce client a des commandes associées'
            ], 400);
        }

        $em->remove($client);
        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Client supprimé avec succès'
        ]);
    }


    // =========================================================
    // SERIALIZE CLIENT
    // $withCommandes = false → list view (N+1 FIX)
    // $withCommandes = true  → detail view (full)
    // =========================================================
    private function serializeClient(Client $client, bool $withCommandes = true): array
    {
        $atelier = $client->getAtelier();

        if ($withCommandes) {
            $commandes = $client->getCommandes()->toArray();

            usort(
                $commandes,
                fn(Commande $a, Commande $b) =>
                    ($b->getId() ?? 0) <=> ($a->getId() ?? 0)
            );

            $commandesData = [];
            foreach ($commandes as $commande) {
                $commandesData[] = $this->serializeCommande($commande);
            }

            $commandesCount = count($commandesData);
        } else {
            // Version légère: COUNT query bark, ma n7ammelch el commandes
            $commandesData = [];
            $commandesCount = $client->getCommandes()->count();
        }

        return [
            'id' => $client->getId(),
            'name' => $client->getName(),
            'phone' => $client->getPhone(),
            'adresse' => $client->getAdresse(),
            'atelierId' => $atelier?->getId(),
            'atelierName' => $atelier?->getName(),
            'commandesCount' => $commandesCount,
            'commandes' => $commandesData,
        ];
    }


    // =========================================================
    // SERIALIZE COMMANDE
    // =========================================================
    private function serializeCommande(Commande $commande): array
    {
        return [
            'id' => $commande->getId(),
            'reference' => $commande->getReference(),
            'clientName' => $commande->getClientName(),
            'phone' => $commande->getPhone(),
            'email' => $commande->getEmail(),
            'adresse' => $commande->getAdresse(),
            'typeMarbre' => $commande->getTypeMarbre(),
            'typeProjet' => $commande->getTypeProjet(),
            'finition' => $commande->getFinition(),
            'longueur' => $commande->getLongueur(),
            'largeur' => $commande->getLargeur(),
            'quantite' => $commande->getQuantite(),
            'surface' => $commande->getSurface(),
            'prixM2' => $commande->getPrixM2(),
            'totalPrice' => $commande->getTotalPrice(),
            'remise' => $commande->getRemise(),
            'advance' => $commande->getAdvance(),
            'reste' => $commande->getReste(),
            'statut' => $commande->getStatut(),
            'notes' => $commande->getNotes(),
            'date' => $commande->getDate()?->format('Y-m-d'),
            'livraison' => $commande->getLivraison()?->format('Y-m-d'),
        ];
    }
}