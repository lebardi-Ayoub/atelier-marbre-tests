<?php

namespace App\Repository;

use App\Entity\Notification;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class NotificationRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Notification::class);
    }

    // =========================================================
    // NOTIFICATIONS D'UN ATELIER
    // =========================================================

    public function findForAtelier(?int $atelierId): array
    {
        if (!$atelierId) {
            return [];
        }

        return $this->createQueryBuilder('n')
            ->andWhere('n.atelier = :atelierId')
            ->setParameter('atelierId', $atelierId)
            ->orderBy('n.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }


    // =========================================================
    // NOTIFICATIONS NON LUES D'UN ATELIER
    // =========================================================

    public function findUnreadForAtelier(?int $atelierId): array
    {
        if (!$atelierId) {
            return [];
        }

        return $this->createQueryBuilder('n')
            ->andWhere('n.atelier = :atelierId')
            ->andWhere('n.isRead = :isRead')
            ->setParameter('atelierId', $atelierId)
            ->setParameter('isRead', false)
            ->orderBy('n.createdAt', 'DESC')
            ->getQuery()
            ->getResult();
    }


    // =========================================================
    // VÉRIFIER SI UNE NOTIFICATION APPARTIENT À UN ATELIER
    // =========================================================

    public function notificationBelongsToAtelier(
        Notification $notification,
        ?int $atelierId
    ): bool {
        if (!$atelierId || !$notification->getAtelier()) {
            return false;
        }

        return (int) $notification->getAtelier()->getId() === (int) $atelierId;
    }
}