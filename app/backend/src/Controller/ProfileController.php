<?php

namespace App\Controller;

use App\Entity\User;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Routing\Attribute\Route;

class ProfileController extends AbstractController
{
    #[Route('/api/profile/avatar', name: 'app_profile_avatar', methods: ['POST'])]
    public function uploadAvatar(Request $request, EntityManagerInterface $em): JsonResponse
    {
        $user = $this->getUser();

        if (!$user instanceof User) {
            return $this->json(['success' => false, 'message' => 'Non authentifié'], 401);
        }

        $image = $request->files->get('avatar');

        if (!$image) {
            return $this->json(['success' => false, 'message' => 'Aucune image fournie'], 400);
        }

        if (!$image->isValid()) {
            return $this->json(['success' => false, 'message' => 'Image invalide'], 400);
        }

        // Validation Size (Max 2MB)
        if ($image->getSize() > 2 * 1024 * 1024) {
            return $this->json(['success' => false, 'message' => 'Image trop grande (max 2Mo)'], 400);
        }

        $extension = $image->guessExtension() ?? 'jpg';
        $allowed = ['jpg', 'jpeg', 'png', 'webp'];
        if (!in_array(strtolower($extension), $allowed)) {
            return $this->json(['success' => false, 'message' => 'Format non supporté'], 400);
        }

        $uploadDir = $this->getParameter('kernel.project_dir') . '/public/uploads/avatars';
        
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        // Na77i el tsawira l 9dima ken mawjouda
        if ($user->getProfileImage()) {
            $oldPath = $uploadDir . '/' . $user->getProfileImage();
            if (file_exists($oldPath)) {
                @unlink($oldPath);
            }
        }

        $newFilename = 'avatar_' . $user->getId() . '_' . bin2hex(random_bytes(4)) . '.' . $extension;
        $image->move($uploadDir, $newFilename);

        $user->setProfileImage($newFilename);
        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Photo de profil mise à jour',
            'profileImage' => $newFilename,
            'url' => '/uploads/avatars/' . $newFilename
        ]);
    }
}