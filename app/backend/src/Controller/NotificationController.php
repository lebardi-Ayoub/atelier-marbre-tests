<?php

namespace App\Controller;

use App\Entity\Notification;
use App\Repository\NotificationRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/notifications')]
class NotificationController extends AbstractController
{
    // =========================================================
    // GET /api/notifications
    // =========================================================
    #[Route('', name: 'notifications_index', methods: ['GET'])]
    public function index(
        NotificationRepository $notificationRepository
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        $notifications = [];

        // -----------------------------------------------------
        // ADMIN (Ychouf ghir system notifications)
        // -----------------------------------------------------
        if (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            $notifications = $notificationRepository->findBy(
                ['type' => 'SYSTEM'], // 👈 FIX: Na77ina el 'findBy([])' elli kan yjib kolchi
                ['createdAt' => 'DESC']
            );
        }

        // -----------------------------------------------------
        // CLIENT
        // -----------------------------------------------------
        elseif (in_array('ROLE_CLIENT', $user->getRoles(), true)) {
            $email = $user->getUserIdentifier();
            $notifications = $notificationRepository->findBy(
                ['clientEmail' => $email],
                ['createdAt' => 'DESC']
            );
        }

        // -----------------------------------------------------
        // ATELIER
        // -----------------------------------------------------
        elseif (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            $atelier = $user->getAtelier();

            if (!$atelier) {
                return $this->json(['success' => false, 'message' => 'Aucun atelier associé'], 403);
            }

            // Tw el DB fiha atelier_id, donc nfiltriw direct
            $notifications = $notificationRepository->findBy(
                ['atelier' => $atelier],
                ['createdAt' => 'DESC']
            );
        }

        else {
            return $this->json(['success' => false, 'message' => 'Accès refusé'], 403);
        }

        // -----------------------------------------------------
        // SERIALIZATION
        // -----------------------------------------------------
        $data = [];
        $unreadCount = 0;

        foreach ($notifications as $notification) {
            if (!$notification->isRead()) {
                $unreadCount++;
            }
            $data[] = $this->serializeNotification($notification);
        }

        return $this->json([
            'success' => true,
            'count' => count($data),
            'unreadCount' => $unreadCount,
            'notifications' => $data
        ]);
    }

    // =========================================================
    // GET /api/notifications/client
    // =========================================================
    #[Route('/client', name: 'notifications_client', methods: ['GET'], priority: 20)]
    public function clientNotifications(
        NotificationRepository $notificationRepository
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        if (!in_array('ROLE_CLIENT', $user->getRoles(), true)) {
            return $this->json(['success' => false, 'message' => 'Cette route est réservée aux clients'], 403);
        }

        $email = $user->getUserIdentifier();
        $notifications = $notificationRepository->findBy(
            ['clientEmail' => $email],
            ['createdAt' => 'DESC']
        );

        $data = [];
        $unreadCount = 0;

        foreach ($notifications as $notification) {
            if (!$notification->isRead()) {
                $unreadCount++;
            }
            $data[] = $this->serializeNotification($notification);
        }

        return $this->json([
            'success' => true,
            'count' => count($data),
            'unreadCount' => $unreadCount,
            'notifications' => $data
        ]);
    }

    // =========================================================
    // GET /api/notifications/{id}
    // =========================================================
    #[Route('/{id}', name: 'notifications_show', methods: ['GET'], priority: 1)]
    public function show(
        int $id,
        NotificationRepository $notificationRepository
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        $notification = $notificationRepository->find($id);

        if (!$notification) {
            return $this->json(['success' => false, 'message' => 'Notification introuvable'], 404);
        }

        if (!$this->canAccessNotification($user, $notification)) {
            return $this->json(['success' => false, 'message' => 'Accès refusé'], 403);
        }

        return $this->json([
            'success' => true,
            'notification' => $this->serializeNotification($notification)
        ]);
    }

    // =========================================================
    // PUT /api/notifications/{id}/read
    // =========================================================
    #[Route('/{id}/read', name: 'notifications_read', methods: ['PUT', 'PATCH'], priority: 10)]
    public function markAsRead(
        int $id,
        NotificationRepository $notificationRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        $notification = $notificationRepository->find($id);

        if (!$notification) {
            return $this->json(['success' => false, 'message' => 'Notification introuvable'], 404);
        }

        if (!$this->canAccessNotification($user, $notification)) {
            return $this->json(['success' => false, 'message' => 'Accès refusé'], 403);
        }

        $notification->setIsRead(true);
        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Notification marquée comme lue',
            'notification' => [
                'id' => $notification->getId(),
                'isRead' => $notification->isRead()
            ]
        ]);
    }

    // =========================================================
    // PUT /api/notifications/read-all
    // =========================================================
    #[Route('/read-all', name: 'notifications_read_all', methods: ['PUT', 'PATCH'], priority: 20)]
    public function markAllAsRead(
        NotificationRepository $notificationRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        $notifications = [];

        if (in_array('ROLE_CLIENT', $user->getRoles(), true)) {
            $email = $user->getUserIdentifier();
            $notifications = $notificationRepository->findBy(['clientEmail' => $email, 'isRead' => false]);
        } 
        elseif (in_array('ROLE_ATELIER', $user->getRoles(), true)) {
            $atelier = $user->getAtelier();
            if (!$atelier) {
                return $this->json(['success' => false, 'message' => 'Aucun atelier associé'], 403);
            }
            $notifications = $notificationRepository->findBy(['atelier' => $atelier, 'isRead' => false]);
        } 
        elseif (in_array('ROLE_ADMIN', $user->getRoles(), true)) {
            // Admin yna77i ghir el notifications mte3 el système
            $notifications = $notificationRepository->findBy(['type' => 'SYSTEM', 'isRead' => false]);
        } 
        else {
            return $this->json(['success' => false, 'message' => 'Accès refusé'], 403);
        }

        foreach ($notifications as $notification) {
            $notification->setIsRead(true);
        }

        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Toutes les notifications ont été marquées comme lues',
            'updated' => count($notifications)
        ]);
    }

    // =========================================================
    // DELETE /api/notifications/{id}
    // =========================================================
    #[Route('/{id}', name: 'notifications_delete', methods: ['DELETE'], priority: 1)]
    public function delete(
        int $id,
        NotificationRepository $notificationRepository,
        EntityManagerInterface $em
    ): JsonResponse {
        $user = $this->getUser();

        if (!$user) {
            return $this->json(['success' => false, 'message' => 'Utilisateur non authentifié'], 401);
        }

        $notification = $notificationRepository->find($id);

        if (!$notification) {
            return $this->json(['success' => false, 'message' => 'Notification introuvable'], 404);
        }

        if (!$this->canAccessNotification($user, $notification)) {
            return $this->json(['success' => false, 'message' => 'Accès refusé'], 403);
        }

        $em->remove($notification);
        $em->flush();

        return $this->json([
            'success' => true,
            'message' => 'Notification supprimée'
        ]);
    }

    // =========================================================
    // HELPER: CAN ACCESS NOTIFICATION
    // =========================================================
    private function canAccessNotification($user, Notification $notification): bool
    {
        $roles = $user->getRoles();

        // Admin: y5ou ghir system
        if (in_array('ROLE_ADMIN', $roles, true)) {
            return $notification->getType() === 'SYSTEM';
        }

        // Client: lezmou ykoun email mte3ou
        if (in_array('ROLE_CLIENT', $roles, true)) {
            return $notification->getClientEmail() === $user->getUserIdentifier();
        }

        // Atelier: lezmou ykoun atelier_id mte3ou
        if (in_array('ROLE_ATELIER', $roles, true)) {
            $atelier = $user->getAtelier();
            return $atelier && $notification->getAtelier()?->getId() === $atelier->getId();
        }

        return false;
    }

    // =========================================================
    // SERIALIZE
    // =========================================================
    private function serializeNotification(Notification $notification): array
    {
        return [
            'id' => $notification->getId(),
            'message' => $notification->getMessage(),
            'clientEmail' => $notification->getClientEmail(),
            'commandeId' => $notification->getCommandeId(),
            'type' => $notification->getType(),
            'isRead' => $notification->isRead(),
            'createdAt' => $notification->getCreatedAt() ? $notification->getCreatedAt()->format('Y-m-d H:i:s') : null,
        ];
    }
}