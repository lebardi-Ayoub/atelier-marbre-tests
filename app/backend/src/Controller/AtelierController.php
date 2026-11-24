<?php

namespace App\Controller;

use App\Entity\Atelier;
use App\Entity\User;
use App\Repository\AtelierRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;

#[Route('/api/atelier')]
class AtelierController extends AbstractController
{
    /**
     * GET /api/atelier
     */
    #[Route('', name: 'app_atelier_index', methods: ['GET'])]
    public function index(AtelierRepository $atelierRepository): JsonResponse
    {
        $ateliers = $atelierRepository->findAll();
        $data = [];

        foreach ($ateliers as $atelier) {
            $data[] = $this->atelierToArray($atelier);
        }

        return $this->json([
            'success' => true,
            'count' => count($data),
            'data' => $data,
        ]);
    }

    /**
     * GET /api/atelier/me
     * Récupère l'atelier associé à l'utilisateur connecté.
     */
    #[Route('/me', name: 'app_atelier_me', methods: ['GET'])]
    public function me(): JsonResponse
    {
        $user = $this->getUser();

        if (!$user instanceof User) {
            return $this->json([
                'success' => false,
                'message' => 'Utilisateur non authentifié.',
            ], 401);
        }

        if (!in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            return $this->json([
                'success' => false,
                'message' => 'Accès réservé aux comptes atelier.',
                'roles' => $user->getRoles(),
            ], 403);
        }

        // 👇 FIX: On récupère l'atelier directement via l'utilisateur
        $atelier = $user->getAtelier();

        if (!$atelier instanceof Atelier) {
            return $this->json([
                'success' => false,
                'message' => 'Aucun atelier associé à cet utilisateur.',
                'userId' => $user->getId(),
            ], 404);
        }

        return $this->json([
            'success' => true,
            'data' => $this->atelierToArray($atelier, $user),
        ]);
    }

    /**
     * POST /api/atelier
     * Crée un atelier et son compte utilisateur.
     */
    #[Route('', name: 'app_atelier_create', methods: ['POST'])]
    public function create(
        Request $request,
        EntityManagerInterface $entityManager,
        UserPasswordHasherInterface $passwordHasher,
        MailerInterface $mailer
    ): JsonResponse {
        try {
            $data = json_decode($request->getContent(), true);

            if (!is_array($data)) {
                return $this->json(['success' => false, 'message' => 'Données JSON invalides.'], 400);
            }

            $name = trim((string) ($data['name'] ?? $data['nom'] ?? ''));
            $email = trim((string) ($data['email'] ?? ''));
            $phone = trim((string) ($data['phone'] ?? $data['telephone'] ?? ''));

            if ($name === '' || $email === '') {
                return $this->json(['success' => false, 'message' => 'Le nom et l’email sont obligatoires.'], 400);
            }

            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                return $this->json(['success' => false, 'message' => 'Adresse email invalide.'], 400);
            }

            $userRepository = $entityManager->getRepository(User::class);
            $atelierRepository = $entityManager->getRepository(Atelier::class);

            if ($userRepository->findOneBy(['email' => $email])) {
                return $this->json(['success' => false, 'message' => 'Cet email est déjà utilisé par un compte.'], 409);
            }

            if ($atelierRepository->findOneBy(['email' => $email])) {
                return $this->json(['success' => false, 'message' => 'Cet email est déjà associé à un atelier.'], 409);
            }

            $atelier = new Atelier();
            $atelier->setName($name);
            $atelier->setEmail($email);
            $atelier->setPhone($phone);
            $atelier->setAdresse(trim((string) ($data['adresse'] ?? '')));
            $atelier->setVille(trim((string) ($data['ville'] ?? '')));
            $atelier->setGouvernorat(trim((string) ($data['gouvernorat'] ?? '')));
            $atelier->setCodePostal(trim((string) ($data['codePostal'] ?? $data['code_postal'] ?? '')));
            $atelier->setResponsableNom(trim((string) ($data['responsableNom'] ?? '')));
            $atelier->setResponsablePhone(trim((string) ($data['responsablePhone'] ?? '')));
            $atelier->setDescription(trim((string) ($data['description'] ?? '')));
            $atelier->setIsOpen(array_key_exists('isOpen', $data) ? (bool) $data['isOpen'] : true);

            $plainPassword = trim((string) ($data['password'] ?? ''));
            if ($plainPassword === '') {
                $plainPassword = bin2hex(random_bytes(6));
            }

            $user = new User();
            $user->setNom($name);
            $user->setEmail($email);
            $user->setTelephone($phone);
            $user->setRoles(['ROLE_ATELIER']);
            $user->setPassword($passwordHasher->hashPassword($user, $plainPassword));
            
            // 👇 L'UTILISATEUR EST LIÉ À L'ATELIER (ManyToOne)
            $user->setAtelier($atelier);

            $entityManager->persist($user);
            $entityManager->persist($atelier);
            $entityManager->flush();

            $emailSent = false;

            try {
                $emailMessage = (new Email())
                    ->from('no-reply@atelier-marbre.com')
                    ->to($email)
                    ->subject('Création de votre compte Atelier Marbre')
                    ->html(
                        '<h2>Bienvenue dans Atelier Marbre</h2>'
                        . '<p>Bonjour <strong>' . htmlspecialchars($name, ENT_QUOTES, 'UTF-8') . '</strong>,</p>'
                        . '<p>Votre compte atelier a été créé.</p>'
                        . '<p>Email : ' . htmlspecialchars($email, ENT_QUOTES, 'UTF-8') . '</p>'
                        . '<p>Mot de passe : ' . htmlspecialchars($plainPassword, ENT_QUOTES, 'UTF-8') . '</p>'
                        . '<p>Vous pouvez maintenant vous connecter.</p>'
                    );
                $mailer->send($emailMessage);
                $emailSent = true;
            } catch (\Throwable $mailError) {}

            return $this->json([
                'success' => true,
                'message' => 'Atelier créé avec succès.',
                'emailSent' => $emailSent,
                'data' => $this->atelierToArray($atelier, $user),
                'generatedPassword' => $plainPassword,
            ], 201);
        } catch (\Throwable $e) {
            return $this->json(['success' => false, 'message' => 'Erreur lors de la création de l’atelier.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * PUT /api/atelier/{id}
     */
    #[Route('/{id}', name: 'app_atelier_update', methods: ['PUT'])]
    public function update(
        int $id,
        Request $request,
        AtelierRepository $atelierRepository,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        try {
            $atelier = $atelierRepository->find($id);

            if (!$atelier instanceof Atelier) {
                return $this->json(['success' => false, 'message' => 'Atelier introuvable.'], 404);
            }

            $data = json_decode($request->getContent(), true);

            if (!is_array($data)) {
                return $this->json(['success' => false, 'message' => 'Données JSON invalides.'], 400);
            }

            $fields = [
                'name' => 'setName',
                'email' => 'setEmail',
                'phone' => 'setPhone',
                'adresse' => 'setAdresse',
                'ville' => 'setVille',
                'gouvernorat' => 'setGouvernorat',
                'codePostal' => 'setCodePostal',
                'responsableNom' => 'setResponsableNom',
                'responsablePhone' => 'setResponsablePhone',
                'description' => 'setDescription',
            ];

            foreach ($fields as $field => $setter) {
                if (array_key_exists($field, $data)) {
                    $atelier->$setter(trim((string) $data[$field]));
                }
            }

            if (array_key_exists('isOpen', $data)) {
                $atelier->setIsOpen((bool) $data['isOpen']);
            }

            // 👇 FIX : Mise à jour du premier utilisateur de l'atelier (le créateur/patron)
            $user = $atelier->getUsers()->first();

            if ($user instanceof User) {
                if (array_key_exists('email', $data)) $user->setEmail(trim((string) $data['email']));
                if (array_key_exists('name', $data)) $user->setNom(trim((string) $data['name']));
                if (array_key_exists('phone', $data)) $user->setTelephone(trim((string) $data['phone']));
            }

            $entityManager->flush();

            return $this->json([
                'success' => true,
                'message' => 'Atelier modifié avec succès.',
                'data' => $this->atelierToArray($atelier, $user),
            ]);
        } catch (\Throwable $e) {
            return $this->json(['success' => false, 'message' => 'Erreur lors de la modification.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * PUT /api/atelier/{id}/status
     */
    #[Route('/{id}/status', name: 'app_atelier_updatestatus', methods: ['PUT'])]
    public function updateStatus(
        int $id,
        Request $request,
        AtelierRepository $atelierRepository,
        EntityManagerInterface $entityManager
    ): JsonResponse {
        try {
            $atelier = $atelierRepository->find($id);

            if (!$atelier instanceof Atelier) {
                return $this->json(['success' => false, 'message' => 'Atelier introuvable.'], 404);
            }

            $data = json_decode($request->getContent(), true);

            if (!is_array($data) || !array_key_exists('isOpen', $data)) {
                return $this->json(['success' => false, 'message' => 'Le champ isOpen est obligatoire.'], 400);
            }

            $atelier->setIsOpen((bool) $data['isOpen']);
            $entityManager->flush();

            return $this->json([
                'success' => true,
                'message' => 'Statut modifié avec succès.',
                'data' => ['id' => $atelier->getId(), 'isOpen' => $atelier->isOpen()],
            ]);
        } catch (\Throwable $e) {
            return $this->json(['success' => false, 'message' => 'Erreur lors du changement de statut.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * GET /api/atelier/status/{id}
     */
    #[Route('/status/{id}', name: 'app_atelier_status', methods: ['GET'])]
    public function status(int $id, AtelierRepository $atelierRepository): JsonResponse
    {
        $atelier = $atelierRepository->find($id);

        if (!$atelier instanceof Atelier) {
            return $this->json(['success' => false, 'message' => 'Atelier introuvable.'], 404);
        }

        return $this->json([
            'success' => true,
            'data' => ['id' => $atelier->getId(), 'name' => $atelier->getName(), 'isOpen' => $atelier->isOpen()],
        ]);
    }

    /**
     * DELETE /api/atelier/{id}
     */
    #[Route('/{id}', name: 'app_atelier_delete', methods: ['DELETE'])]
    public function delete(int $id, AtelierRepository $atelierRepository, EntityManagerInterface $entityManager): JsonResponse
    {
        try {
            $atelier = $atelierRepository->find($id);

            if (!$atelier instanceof Atelier) {
                return $this->json(['success' => false, 'message' => 'Atelier introuvable.'], 404);
            }

            $entityManager->remove($atelier);
            $entityManager->flush();

            return $this->json(['success' => true, 'message' => 'Atelier supprimé avec succès.']);
        } catch (\Throwable $e) {
            return $this->json(['success' => false, 'message' => 'Impossible de supprimer cet atelier.', 'error' => $e->getMessage()], 500);
        }
    }

    /**
     * Convertit un atelier en tableau JSON.
     */
    private function atelierToArray(Atelier $atelier, ?User $currentUser = null): array
    {
        // 👇 FIX: On récupère le premier utilisateur de la collection (le créateur de l'atelier)
        $user = $currentUser;
        if (!$user) {
            $user = $atelier->getUsers()->first();
        }

        return [
            'id' => $atelier->getId(),
            'name' => $atelier->getName(),
            'email' => $atelier->getEmail(),
            'phone' => $atelier->getPhone(),
            'adresse' => $atelier->getAdresse(),
            'ville' => $atelier->getVille(),
            'gouvernorat' => $atelier->getGouvernorat(),
            'codePostal' => $atelier->getCodePostal(),
            'responsableNom' => $atelier->getResponsableNom(),
            'responsablePhone' => $atelier->getResponsablePhone(),
            'description' => $atelier->getDescription(),
            'isOpen' => $atelier->isOpen(),
            'user' => $user instanceof User ? [
                'id' => $user->getId(),
                'email' => $user->getEmail(),
                'nom' => $user->getNom(),
                'telephone' => $user->getTelephone(),
                'roles' => $user->getRoles(),
                'profileImage' => $user->getProfileImage(),
            ] : null,
        ];
    }
}