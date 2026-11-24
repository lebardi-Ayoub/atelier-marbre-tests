<?php

namespace App\Controller;

use App\Entity\User;
use App\Entity\Abonnement;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;
use Symfony\Component\PasswordHasher\Hasher\UserPasswordHasherInterface;

#[Route('/api/atelier/users')]
class AtelierUserController extends AbstractController
{
    // 👇 GET: Njib l'liste mte3 l'employés
    #[Route('', name: 'app_atelier_users_index', methods: ['GET'])]
    public function index(EntityManagerInterface $em): JsonResponse
    {
        $currentUser = $this->getUser();
        if (!$currentUser) {
            return $this->json(['success' => false, 'error' => 'Non authentifié.'], 401);
        }

        $atelier = $currentUser->getAtelier();
        if (!$atelier) {
            return $this->json(['success' => false, 'error' => 'Aucun atelier associé.'], 400);
        }

        $users = $em->getRepository(User::class)->findBy(['atelier' => $atelier]);

        $result = [];
        foreach ($users as $user) {
            $result[] = [
                'id' => $user->getId(),
                'nom' => $user->getNom() ?? 'Employé',
                'email' => $user->getEmail(),
            ];
        }

        return $this->json(['success' => true, 'users' => $result]);
    }

    // 👇 POST: Nzid employé jdid
    #[Route('', name: 'app_atelier_users_create', methods: ['POST'])]
    public function create(Request $request, EntityManagerInterface $em, UserPasswordHasherInterface $passwordHasher): JsonResponse
    {
        $currentUser = $this->getUser();
        if (!$currentUser) {
            return $this->json(['success' => false, 'error' => 'Non authentifié.'], 401);
        }

        $atelier = $currentUser->getAtelier();
        if (!$atelier) {
            return $this->json(['success' => false, 'error' => 'Aucun atelier associé.'], 400);
        }

        // 1. Vérification de l'abonnement
        $abonnement = $em->getRepository(Abonnement::class)->findOneBy(
            ['atelier' => $atelier], 
            ['dateExpiration' => 'DESC']
        );

        if (!$abonnement || $abonnement->isExpired()) {
            return $this->json(['success' => false, 'error' => 'Votre abonnement a expiré.'], 403);
        }

        $planName = strtolower($abonnement->getNom());
        $isPro = str_contains($planName, 'pro') || str_contains($planName, 'entreprise');

        // 2. Vérification du plan (Starter limité à 1 user)
        if (!$isPro) {
            $usersCount = $em->getRepository(User::class)->count(['atelier' => $atelier]);
            if ($usersCount >= 1) {
                return $this->json([
                    'success' => false,
                    'error' => 'Le plan Starter est limité à 1 utilisateur. Passez au Plan Pro.'
                ], 403);
            }
        }

        // 3. Récupération des données
        $data = json_decode($request->getContent(), true);
        
        if (empty($data['nom']) || empty($data['email']) || empty($data['password'])) {
            return $this->json(['success' => false, 'error' => 'Nom, email et mot de passe sont obligatoires.'], 400);
        }

        // Vérifier si l'email existe déjà
        $existingUser = $em->getRepository(User::class)->findOneBy(['email' => $data['email']]);
        if ($existingUser) {
            return $this->json(['success' => false, 'error' => 'Cet email est déjà utilisé.'], 400);
        }

        // 4. Création de l'employé
        $newUser = new User();
        $newUser->setNom($data['nom']);
        $newUser->setEmail($data['email']);
        $newUser->setAtelier($atelier);
        $newUser->setRoles(['ROLE_ATELIER']);
        
        $hashedPassword = $passwordHasher->hashPassword($newUser, $data['password']);
        $newUser->setPassword($hashedPassword);

        $em->persist($newUser);
        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Employé ajouté avec succès.',
            'user' => [
                'id' => $newUser->getId(),
                'nom' => $newUser->getNom(),
                'email' => $newUser->getEmail()
            ]
        ], 201);
    }
}