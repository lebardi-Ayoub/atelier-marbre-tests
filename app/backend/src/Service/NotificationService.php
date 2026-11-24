<?php

namespace App\Service;

use App\Entity\Notification;
use Doctrine\ORM\EntityManagerInterface;

class NotificationService
{
    public function __construct(
        private EntityManagerInterface $em
    ) {}

    public function create(string $message): void
    {
        $notification = new Notification();

        $notification->setMessage($message);

        $this->em->persist($notification);
        $this->em->flush();
    }
}