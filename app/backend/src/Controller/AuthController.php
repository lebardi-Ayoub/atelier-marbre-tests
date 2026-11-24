<?php

namespace App\Controller;

use App\Entity\User;
use App\Repository\UserRepository;
use Doctrine\ORM\EntityManagerInterface;
use OpenApi\Attributes as OA;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;
use Symfony\Component\Routing\Attribute\Route;

class AuthController extends AbstractController
{
    // =====================================================
    // REGISTER
    // =====================================================
    #[OA\Post(
        path: "/api/register",
        summary: "Register new client",
        tags: ["Authentication"]
    )]
    #[Route("/api/register", name: "app_auth_register", methods: ["POST"])]
    public function register(
        Request $request,
        UserPasswordHasherInterface $hasher,
        EntityManagerInterface $em
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json([
                "success" => false,
                "error" => "Invalid JSON"
            ], 400);
        }

        if (
            empty($data["nom"]) ||
            empty($data["email"]) ||
            empty($data["password"])
        ) {
            return $this->json([
                "success" => false,
                "error" => "Nom, email et mot de passe sont obligatoires"
            ], 400);
        }

        $email = trim($data["email"]);

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->json([
                "success" => false,
                "error" => "Adresse email invalide"
            ], 400);
        }

        // =====================================================
        // PASSWORD STRENGTH — min 8 caractères
        // =====================================================
        $password = (string) $data["password"];

        if (strlen($password) < 8) {
            return $this->json([
                "success" => false,
                "error" => "Le mot de passe doit contenir au moins 8 caractères"
            ], 400);
        }

        $exists = $em->getRepository(User::class)->findOneBy([
            "email" => $email
        ]);

        if ($exists) {
            return $this->json([
                "success" => false,
                "error" => "Utilisateur déjà existant"
            ], 409);
        }

        $user = new User();
        $user->setNom(trim($data["nom"]));
        $user->setEmail($email);
        $user->setTelephone(
            !empty($data["telephone"]) ? trim($data["telephone"]) : null
        );

        // ⚠️ ATTENTION: ROLE_CLIENT n'est PAS utilisé dans security.yaml.
        // Si /api/register est pour des ATELIERS, il faut:
        //   - créer un Atelier + setRoles(["ROLE_ATELIER"]) + setAtelier($atelier)
        // Si /api/register est pour des CLIENTS (customers), il faut:
        //   - ajouter ROLE_CLIENT dans security.yaml access_control
        $user->setRoles(["ROLE_CLIENT"]);

        $user->setPassword($hasher->hashPassword($user, $password));

        $em->persist($user);
        $em->flush();

        return $this->json([
            "success" => true,
            "message" => "Utilisateur créé avec succès",
            "user" => [
                "id" => $user->getId(),
                "nom" => $user->getNom(),
                "email" => $user->getEmail(),
                "telephone" => $user->getTelephone(),
                "roles" => $user->getRoles()
            ]
        ], 201);
    }


    // =====================================================
    // LOGIN
    // =====================================================
    #[OA\Post(
        path: "/api/login_check",
        summary: "Login",
        tags: ["Authentication"]
    )]
    #[Route("/api/login_check", name: "app_auth_login", methods: ["POST"])]
    public function login(): void
    {
        // Traité par LexikJWTAuthenticationBundle.
    }


    // =====================================================
    // LIST USERS — ADMIN ONLY
    // =====================================================
    #[OA\Get(
        path: "/api/users",
        summary: "List users for administrators",
        tags: ["Users"]
    )]
    #[Route("/api/users", name: "app_auth_users", methods: ["GET"])]
    public function users(UserRepository $userRepository): JsonResponse
    {
        if (!$this->isGranted("ROLE_ADMIN")) {
            return $this->json([
                "success" => false,
                "message" => "Accès réservé aux administrateurs."
            ], 403);
        }

        $users = $userRepository->findAll();
        $result = [];

        foreach ($users as $user) {
            $result[] = [
                "id" => $user->getId(),
                "nom" => $user->getNom(),
                "email" => $user->getEmail(),
                "telephone" => $user->getTelephone(),
                "roles" => $user->getRoles()
            ];
        }

        return $this->json([
            "success" => true,
            "total" => count($result),
            "users" => $result
        ]);
    }


    // =====================================================
    // CHANGE PASSWORD
    // =====================================================
    #[OA\Post(
        path: "/api/change-password",
        summary: "Change authenticated user's password",
        tags: ["Authentication"]
    )]
    #[Route("/api/change-password", name: "app_auth_change_password", methods: ["POST"])]
    public function changePassword(
        Request $request,
        UserPasswordHasherInterface $hasher,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user instanceof User) {
            return $this->json([
                "success" => false,
                "error" => "Utilisateur non authentifié"
            ], 401);
        }

        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json([
                "success" => false,
                "error" => "Invalid JSON"
            ], 400);
        }

        $currentPassword = $data["currentPassword"] ?? "";
        $newPassword = $data["newPassword"] ?? "";
        $confirmPassword = $data["confirmPassword"] ?? "";

        if (empty($currentPassword) || empty($newPassword) || empty($confirmPassword)) {
            return $this->json([
                "success" => false,
                "error" => "Tous les champs sont obligatoires"
            ], 400);
        }

        if (!$hasher->isPasswordValid($user, $currentPassword)) {
            return $this->json([
                "success" => false,
                "error" => "Ancien mot de passe incorrect"
            ], 400);
        }

        if (strlen($newPassword) < 8) {
            return $this->json([
                "success" => false,
                "error" => "Le nouveau mot de passe doit contenir au moins 8 caractères"
            ], 400);
        }

        if ($newPassword !== $confirmPassword) {
            return $this->json([
                "success" => false,
                "error" => "Les mots de passe ne correspondent pas"
            ], 400);
        }

        if ($currentPassword === $newPassword) {
            return $this->json([
                "success" => false,
                "error" => "Le nouveau mot de passe doit être différent de l'ancien"
            ], 400);
        }

        $user->setPassword($hasher->hashPassword($user, $newPassword));
        $em->persist($user);
        $em->flush();

        return $this->json([
            "success" => true,
            "message" => "Mot de passe modifié avec succès"
        ]);
    }
}