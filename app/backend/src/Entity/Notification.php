<?php

namespace App\Entity;

use App\Repository\NotificationRepository;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity(repositoryClass: NotificationRepository::class)]
class Notification
{
    // =========================================================
    // ID
    // =========================================================
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;

    // =========================================================
    // MESSAGE
    // =========================================================
    #[ORM\Column(length: 500)]
    private ?string $message = null;

    // =========================================================
    // CLIENT EMAIL
    // =========================================================
    #[ORM\Column(length: 180)]
    private ?string $clientEmail = null;

    // =========================================================
    // COMMANDE ID
    // =========================================================
    #[ORM\Column(nullable: true)]
    private ?int $commandeId = null;

    // =========================================================
    // TYPE
    // =========================================================
    #[ORM\Column(length: 50, nullable: true)]
    private ?string $type = null;

    // =========================================================
    // READ
    // =========================================================
    #[ORM\Column(name: "is_read")]
    private bool $isRead = false;

    // =========================================================
    // CREATED AT
    // =========================================================
    #[ORM\Column(type: "datetime")]
    private ?\DateTimeInterface $createdAt = null;

    // =========================================================
    // ATELIER (MULTI-TENANCY FIX)
    // =========================================================
    #[ORM\ManyToOne(targetEntity: Atelier::class)]
    #[ORM\JoinColumn(nullable: false, onDelete: 'CASCADE')]
    private ?Atelier $atelier = null;

    // =========================================================
    // CONSTRUCTOR
    // =========================================================
    public function __construct()
    {
        $this->createdAt = new \DateTime();
    }

    // =========================================================
    // ID
    // =========================================================
    public function getId(): ?int
    {
        return $this->id;
    }

    // =========================================================
    // MESSAGE
    // =========================================================
    public function getMessage(): ?string
    {
        return $this->message;
    }

    public function setMessage(string $message): self
    {
        $this->message = $message;
        return $this;
    }

    // =========================================================
    // CLIENT EMAIL
    // =========================================================
    public function getClientEmail(): ?string
    {
        return $this->clientEmail;
    }

    public function setClientEmail(string $clientEmail): self
    {
        $this->clientEmail = $clientEmail;
        return $this;
    }

    // =========================================================
    // COMMANDE ID
    // =========================================================
    public function getCommandeId(): ?int
    {
        return $this->commandeId;
    }

    public function setCommandeId(?int $commandeId): self
    {
        $this->commandeId = $commandeId;
        return $this;
    }

    // =========================================================
    // TYPE
    // =========================================================
    public function getType(): ?string
    {
        return $this->type;
    }

    public function setType(?string $type): self
    {
        $this->type = $type;
        return $this;
    }

    // =========================================================
    // IS READ
    // =========================================================
    public function isRead(): bool
    {
        return $this->isRead;
    }

    public function setIsRead(bool $isRead): self
    {
        $this->isRead = $isRead;
        return $this;
    }

    // =========================================================
    // CREATED AT
    // =========================================================
    public function getCreatedAt(): ?\DateTimeInterface
    {
        return $this->createdAt;
    }

    public function setCreatedAt(\DateTimeInterface $createdAt): self
    {
        $this->createdAt = $createdAt;
        return $this;
    }

    // =========================================================
    // ATELIER
    // =========================================================
    public function getAtelier(): ?Atelier
    {
        return $this->atelier;
    }

    public function setAtelier(?Atelier $atelier): self
    {
        $this->atelier = $atelier;
        return $this;
    }
}