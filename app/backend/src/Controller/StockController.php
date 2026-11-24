<?php

namespace App\Controller;

use App\Entity\Atelier;
use App\Entity\Stock;
use App\Repository\StockRepository;
use Doctrine\ORM\EntityManagerInterface;
use Psr\Log\LoggerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/stock')]
class StockController extends AbstractController
{
    // ============================================================
    // GET /api/stock
    // ============================================================
    #[Route('', methods: ['GET'])]
    public function index(StockRepository $repo, LoggerInterface $logger): JsonResponse
    {
        try {
            $user = $this->getUser();

            if (!$user) {
                return $this->json(['success' => false, 'error' => 'Non authentifié'], 401);
            }

            $roles = $user->getRoles();
            $isAdmin = in_array('ROLE_ADMIN', $roles, true);
            $isAtelier = in_array('ROLE_ATELIER', $roles, true);

            if ($isAdmin) {
                $stocks = $repo->findBy([], ['id' => 'DESC']);
            } elseif ($isAtelier) {
                $atelier = $user->getAtelier();

                if (!$atelier) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Aucun atelier associé à cet utilisateur'
                    ], 403);
                }

                // 👇 FIX: Nfiltriw b el ID mte3 el atelier bch nkounou dharfin 100%
                $stocks = $repo->findBy(['atelier' => $atelier->getId()], ['id' => 'DESC']);
            } else {
                return $this->json(['success' => false, 'error' => 'Accès refusé'], 403);
            }

            $data = [];
            foreach ($stocks as $stock) {
                $stock->updateStock();
                $data[] = $this->stockToArray($stock);
            }

            return $this->json(['success' => true, 'stocks' => $data]);

        } catch (\Throwable $e) {
            $logger->error('Erreur GET /api/stock', ['exception' => $e]);
            return $this->errorResponse('Erreur GET /api/stock', $e);
        }
    }


    // ============================================================
    // POST /api/stock
    // ============================================================
    #[Route('', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $em,
        LoggerInterface $logger
    ): JsonResponse {
        try {
            $user = $this->getUser();

            if (!$user) {
                return $this->json(['success' => false, 'error' => 'Non authentifié'], 401);
            }

            $roles = $user->getRoles();
            $isAdmin = in_array('ROLE_ADMIN', $roles, true);
            $isAtelier = in_array('ROLE_ATELIER', $roles, true);

            if (!$isAdmin && !$isAtelier) {
                return $this->json(['success' => false, 'error' => 'Accès refusé'], 403);
            }

            $data = $this->getRequestData($request);

            $atelier = null;

            if ($isAtelier) {
                $atelier = $user->getAtelier();

                if (!$atelier) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Aucun atelier associé à cet utilisateur'
                    ], 403);
                }
            }

            if ($isAdmin) {
                $atelierId = $data['atelierId'] ?? $data['atelier_id'] ?? null;

                if ($atelierId === null || $atelierId === '') {
                    return $this->json([
                        'success' => false,
                        'error' => 'atelierId est obligatoire pour un administrateur'
                    ], 400);
                }

                if (!is_numeric($atelierId)) {
                    return $this->json([
                        'success' => false,
                        'error' => 'atelierId invalide'
                    ], 400);
                }

                $atelier = $em->getRepository(Atelier::class)->find((int) $atelierId);

                if (!$atelier) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Atelier introuvable'
                    ], 404);
                }
            }

            $typeMarbre = trim((string) ($data['typeMarbre'] ?? ''));
            if ($typeMarbre === '') {
                return $this->json([
                    'success' => false,
                    'error' => 'Le type de marbre est obligatoire'
                ], 400);
            }

            $prixUnitaire = $this->toFloat($data['prixUnitaire'] ?? 0);
            if ($prixUnitaire < 0) {
                return $this->json([
                    'success' => false,
                    'error' => 'Le prix unitaire doit être supérieur ou égal à 0'
                ], 400);
            }

            $longueur = $this->toFloat($data['longueur'] ?? 0);
            if ($longueur <= 0) {
                return $this->json([
                    'success' => false,
                    'error' => 'La longueur doit être supérieure à 0 cm'
                ], 400);
            }

            $largeur = $this->toFloat($data['largeur'] ?? 0);
            if ($largeur <= 0) {
                return $this->json([
                    'success' => false,
                    'error' => 'La largeur doit être supérieure à 0 cm'
                ], 400);
            }

            $quantite = $this->toInt($data['quantite'] ?? 0);
            if ($quantite <= 0) {
                return $this->json([
                    'success' => false,
                    'error' => 'La quantité doit être supérieure à 0'
                ], 400);
            }

            $surfaceUtilisee = 0.0;
            if (array_key_exists('surfaceUtilisee', $data)) {
                $surfaceUtilisee = $this->toFloat($data['surfaceUtilisee']);
                if ($surfaceUtilisee < 0) {
                    return $this->json([
                        'success' => false,
                        'error' => 'La surface utilisée ne peut pas être négative'
                    ], 400);
                }
            }

            $surfaceUnePlaque = ($longueur * $largeur) / 10000;
            $surfaceTotale = round($surfaceUnePlaque * $quantite, 4);

            if ($surfaceUtilisee > $surfaceTotale) {
                return $this->json([
                    'success' => false,
                    'error' => 'La surface utilisée dépasse la surface totale',
                    'surfaceTotale' => $surfaceTotale,
                    'surfaceUtilisee' => $surfaceUtilisee
                ], 400);
            }

            $stock = new Stock();
            $stock->setAtelier($atelier);
            $stock->setTypeMarbre($typeMarbre);
            $stock->setPrixUnitaire($prixUnitaire);
            $stock->setLongueur($longueur);
            $stock->setLargeur($largeur);
            $stock->setQuantite($quantite);
            $stock->setSurfaceUtilisee($surfaceUtilisee);
            $stock->calculateSurface();
            $stock->updateStock();

            $this->uploadImage($stock, $request);

            $em->persist($stock);
            $em->flush();

            return $this->json([
                'success' => true,
                'message' => 'Stock créé avec succès',
                'stock' => $this->stockToArray($stock)
            ], 201);

        } catch (\Throwable $e) {
            $logger->error('Erreur création stock', [
                'exception' => $e,
                'user_id' => $this->getUser()?->getId(),
            ]);
            return $this->errorResponse('Erreur lors de la création du stock', $e);
        }
    }


    // ============================================================
    // PUT/PATCH/POST /api/stock/{id}
    // ============================================================
    #[Route('/{id}', methods: ['PUT', 'PATCH', 'POST'])]
    public function update(
        Stock $stock,
        Request $request,
        EntityManagerInterface $em,
        LoggerInterface $logger
    ): JsonResponse {
        try {
            $user = $this->getUser();

            if (!$user) {
                return $this->json(['success' => false, 'error' => 'Non authentifié'], 401);
            }

            $roles = $user->getRoles();
            $isAdmin = in_array('ROLE_ADMIN', $roles, true);
            $isAtelier = in_array('ROLE_ATELIER', $roles, true);

            if (!$isAdmin && !$isAtelier) {
                return $this->json(['success' => false, 'error' => 'Accès refusé'], 403);
            }

            if ($isAtelier) {
                $atelier = $user->getAtelier();

                if (!$atelier) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Aucun atelier associé'
                    ], 403);
                }

                $stockAtelier = $stock->getAtelier();
                if (!$stockAtelier || $stockAtelier->getId() !== $atelier->getId()) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Ce stock ne vous appartient pas'
                    ], 403);
                }
            }

            $data = $this->getRequestData($request);

            if (array_key_exists('typeMarbre', $data)) {
                $typeMarbre = trim((string) $data['typeMarbre']);
                if ($typeMarbre === '') {
                    return $this->json([
                        'success' => false,
                        'error' => 'Le type de marbre est obligatoire'
                    ], 400);
                }
                $stock->setTypeMarbre($typeMarbre);
            }

            if (array_key_exists('prixUnitaire', $data)) {
                $prix = $this->toFloat($data['prixUnitaire']);
                if ($prix < 0) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Le prix unitaire doit être supérieur ou égal à 0'
                    ], 400);
                }
                $stock->setPrixUnitaire($prix);
            }

            if (array_key_exists('longueur', $data)) {
                $longueur = $this->toFloat($data['longueur']);
                if ($longueur <= 0) {
                    return $this->json([
                        'success' => false,
                        'error' => 'La longueur doit être supérieure à 0 cm'
                    ], 400);
                }
                $stock->setLongueur($longueur);
            }

            if (array_key_exists('largeur', $data)) {
                $largeur = $this->toFloat($data['largeur']);
                if ($largeur <= 0) {
                    return $this->json([
                        'success' => false,
                        'error' => 'La largeur doit être supérieure à 0 cm'
                    ], 400);
                }
                $stock->setLargeur($largeur);
            }

            if (array_key_exists('quantite', $data)) {
                $quantite = $this->toInt($data['quantite']);
                if ($quantite <= 0) {
                    return $this->json([
                        'success' => false,
                        'error' => 'La quantité doit être supérieure à 0'
                    ], 400);
                }
                $stock->setQuantite($quantite);
            }

            if (array_key_exists('surfaceUtilisee', $data)) {
                $surfaceUtilisee = $this->toFloat($data['surfaceUtilisee']);
                if ($surfaceUtilisee < 0) {
                    return $this->json([
                        'success' => false,
                        'error' => 'La surface utilisée ne peut pas être négative'
                    ], 400);
                }
                $stock->setSurfaceUtilisee($surfaceUtilisee);
            }

            $stock->calculateSurface();
            $stock->updateStock();

            $surfaceTotale = $stock->getSurfaceTotale();
            $surfaceUtilisee = $stock->getSurfaceUtilisee();

            if ($surfaceUtilisee > $surfaceTotale) {
                return $this->json([
                    'success' => false,
                    'error' => 'La surface utilisée dépasse la surface totale',
                    'surfaceTotale' => round($surfaceTotale, 4),
                    'surfaceUtilisee' => round($surfaceUtilisee, 4),
                    'message' => sprintf(
                        'Surface utilisée : %.4f m² / Surface totale : %.4f m²',
                        $surfaceUtilisee,
                        $surfaceTotale
                    )
                ], 400);
            }

            $this->uploadImage($stock, $request);

            $em->flush();

            return $this->json([
                'success' => true,
                'message' => 'Stock modifié avec succès',
                'stock' => $this->stockToArray($stock)
            ]);

        } catch (\Throwable $e) {
            $logger->error('Erreur update stock', [
                'exception' => $e,
                'stock_id' => $stock->getId(),
                'user_id' => $this->getUser()?->getId(),
            ]);
            return $this->errorResponse('Erreur lors de la modification du stock', $e, [
                'stockId' => $stock->getId(),
            ]);
        }
    }


    // ============================================================
    // DELETE /api/stock/{id}
    // ============================================================
    #[Route('/{id}', methods: ['DELETE'])]
    public function delete(
        Stock $stock,
        EntityManagerInterface $em,
        LoggerInterface $logger
    ): JsonResponse {
        try {
            $user = $this->getUser();

            if (!$user) {
                return $this->json(['success' => false, 'error' => 'Non authentifié'], 401);
            }

            $roles = $user->getRoles();
            $isAdmin = in_array('ROLE_ADMIN', $roles, true);
            $isAtelier = in_array('ROLE_ATELIER', $roles, true);

            if (!$isAdmin && !$isAtelier) {
                return $this->json(['success' => false, 'error' => 'Accès refusé'], 403);
            }

            if ($isAtelier) {
                $atelier = $user->getAtelier();

                if (!$atelier) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Aucun atelier associé'
                    ], 403);
                }

                $stockAtelier = $stock->getAtelier();
                if (!$stockAtelier || $stockAtelier->getId() !== $atelier->getId()) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Ce stock ne vous appartient pas'
                    ], 403);
                }
            }

            if (method_exists($stock, 'getCommandes')) {
                $commandes = $stock->getCommandes();
                if ($commandes && $commandes->count() > 0) {
                    return $this->json([
                        'success' => false,
                        'error' => 'Impossible de supprimer ce stock car il est utilisé par des commandes'
                    ], 400);
                }
            }

            $image = $stock->getImage();
            if ($image) {
                $imagePath = $this->getParameter('kernel.project_dir')
                    . '/public/uploads/stock/' . $image;
                if (file_exists($imagePath)) {
                    @unlink($imagePath);
                }
            }

            $em->remove($stock);
            $em->flush();

            return $this->json([
                'success' => true,
                'message' => 'Stock supprimé avec succès'
            ]);

        } catch (\Throwable $e) {
            $logger->error('Erreur delete stock', [
                'exception' => $e,
                'stock_id' => $stock->getId(),
                'user_id' => $this->getUser()?->getId(),
            ]);
            return $this->errorResponse('Erreur lors de la suppression du stock', $e);
        }
    }


    // ============================================================
    // IMAGE UPLOAD — sécurisé
    // ============================================================
    private function uploadImage(Stock $stock, Request $request): void
    {
        $image = $request->files->get('image');

        if (!$image) {
            return;
        }

        if (!$image->isValid()) {
            throw new \RuntimeException('Image invalide');
        }

        // SIZE LIMIT — 5MB max
        if ($image->getSize() > 5 * 1024 * 1024) {
            throw new \RuntimeException('Image trop volumineuse (max 5 MB)');
        }

        // CONTENT VALIDATION — mch ghir extension
        $imageInfo = @getimagesize($image->getPathname());
        if ($imageInfo === false) {
            throw new \RuntimeException('Le fichier n\'est pas une image valide');
        }

        $allowedMimeTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!in_array($imageInfo['mime'], $allowedMimeTypes, true)) {
            throw new \RuntimeException('Type d\'image non autorisé. Formats acceptés: JPG, PNG, WEBP');
        }

        // EXTENSION — 5atitha mel mime (mch mel filename)
        $extension = match ($imageInfo['mime']) {
            'image/jpeg' => 'jpg',
            'image/png' => 'png',
            'image/webp' => 'webp',
            default => throw new \RuntimeException('Extension non supportée'),
        };

        // DIRECTORY
        $directory = $this->getParameter('kernel.project_dir') . '/public/uploads/stock';

        if (!is_dir($directory)) {
            if (!mkdir($directory, 0755, true) && !is_dir($directory)) {
                throw new \RuntimeException('Impossible de créer le dossier uploads/stock');
            }
        }

        // DELETE OLD IMAGE
        $oldImage = $stock->getImage();
        if ($oldImage) {
            $oldPath = $directory . '/' . $oldImage;
            if (file_exists($oldPath)) {
                @unlink($oldPath);
            }
        }

        // FILENAME — random, non-prédictible
        $filename = 'stock_' . bin2hex(random_bytes(16)) . '.' . $extension;

        $image->move($directory, $filename);

        $stock->setImage($filename);
    }


    // ============================================================
    // REQUEST DATA
    // ============================================================
    private function getRequestData(Request $request): array
    {
        $data = $request->request->all();
        if (!empty($data)) {
            return $data;
        }

        $contentType = $request->headers->get('Content-Type', '');

        if (str_contains(strtolower($contentType), 'application/json')) {
            $content = $request->getContent();

            if (trim($content) === '') {
                return [];
            }

            $json = json_decode($content, true);

            if (json_last_error() !== JSON_ERROR_NONE) {
                throw new \RuntimeException('JSON invalide : ' . json_last_error_msg());
            }

            return is_array($json) ? $json : [];
        }

        return [];
    }


    // ============================================================
    // STOCK → ARRAY
    // ============================================================
    private function stockToArray(Stock $stock): array
    {
        return [
            'id' => $stock->getId(),
            'atelierId' => $stock->getAtelier()?->getId(),
            'typeMarbre' => $stock->getTypeMarbre(),
            'prixUnitaire' => round($stock->getPrixUnitaire(), 2),
            'longueur' => round($stock->getLongueur(), 2),
            'largeur' => round($stock->getLargeur(), 2),
            'quantite' => $stock->getQuantite(),
            'surfaceTotale' => round($stock->getSurfaceTotale(), 4),
            'surfaceUtilisee' => round($stock->getSurfaceUtilisee(), 4),
            'surfaceDisponible' => round($stock->getSurfaceDisponible(), 4),
            'image' => $stock->getImage(),
            'imageUrl' => $stock->getImage() ? '/uploads/stock/' . $stock->getImage() : null,
        ];
    }


    // ============================================================
    // ERROR RESPONSE — masqué en production
    // ============================================================
    private function errorResponse(
        string $publicMessage,
        \Throwable $e,
        array $extra = []
    ): JsonResponse {
        $payload = [
            'success' => false,
            'error' => $publicMessage,
        ];

        // F dev (XAMPP): détail visible. F prod: masqué.
        if ($this->getParameter('kernel.debug')) {
            $payload['message'] = $e->getMessage();
            $payload['file'] = $e->getFile();
            $payload['line'] = $e->getLine();
        }

        return $this->json(array_merge($payload, $extra), 500);
    }


    // ============================================================
    // STRING / NUMBER → FLOAT
    // ============================================================
    private function toFloat(mixed $value): float
    {
        if ($value === null || $value === '') {
            return 0.0;
        }

        if (is_string($value)) {
            $value = str_replace([' ', ','], ['', '.'], trim($value));
        }

        if (!is_numeric($value)) {
            return 0.0;
        }

        return (float) $value;
    }


    // ============================================================
    // STRING / NUMBER → INT
    // ============================================================
    private function toInt(mixed $value): int
    {
        if ($value === null || $value === '') {
            return 0;
        }

        if (is_string($value)) {
            $value = str_replace(' ', '', trim($value));
        }

        if (!is_numeric($value)) {
            return 0;
        }

        return (int) $value;
    }
}