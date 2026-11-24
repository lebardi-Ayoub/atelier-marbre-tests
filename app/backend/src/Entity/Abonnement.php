<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use App\Repository\AbonnementRepository;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: AbonnementRepository::class)]
class Abonnement
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['abo:read'])]
    private ?int $id = null;

    // ================= INFO =================

    #[ORM\Column(length: 100)]
    #[Groups(['abo:read', 'abo:write'])]
    private ?string $nom = null;

    #[ORM\Column(type: "float")]
    #[Groups(['abo:read', 'abo:write'])]
    private ?float $prix = null;

    #[ORM\Column(type: "date")]
    #[Groups(['abo:read', 'abo:write'])]
    private ?\DateTimeInterface $dateDebut = null;

    #[ORM\Column(type: "date")]
    #[Groups(['abo:read', 'abo:write'])]
    private ?\DateTimeInterface $dateExpiration = null;

    // ================= RELATION =================

    #[ORM\ManyToOne(inversedBy: "abonnements")]
    #[ORM\JoinColumn(nullable: false)]
    #[Groups(['abo:read'])]
    private ?Atelier $atelier = null;

    // ================= GETTERS / SETTERS =================

    public function getId(): ?int
    {
        return $this->id;
    }

    public function getNom(): ?string
    {
        return $this->nom;
    }

    public function setNom(?string $nom): self
    {
        $this->nom = $nom;
        return $this;
    }

    public function getPrix(): ?float
    {
        return $this->prix;
    }

    public function setPrix(?float $prix): self
    {
        $this->prix = $prix;
        return $this;
    }

    public function getDateDebut(): ?\DateTimeInterface
    {
        return $this->dateDebut;
    }

    public function setDateDebut(?\DateTimeInterface $dateDebut): self
    {
        $this->dateDebut = $dateDebut;
        return $this;
    }

    public function getDateExpiration(): ?\DateTimeInterface
    {
        return $this->dateExpiration;
    }

    public function setDateExpiration(?\DateTimeInterface $dateExpiration): self
    {
        $this->dateExpiration = $dateExpiration;
        return $this;
    }

    public function getAtelier(): ?Atelier
    {
        return $this->atelier;
    }

    public function setAtelier(?Atelier $atelier): self
    {
        $this->atelier = $atelier;
        return $this;
    }

    // ============================================================
    // 👇 ZIDNA HEDHOM (FONCTIONS HELPERS) 👇
    // ============================================================

    /**
     * Nchoufou ken l'abonnement mazel s7i7 wala fet (mfouty).
     */
    public function isExpired(): bool
    {
        if (!$this->dateExpiration) {
            return true; // Ken ma fama ta date, n7assbouh expiré
        }
        
        $today = new \DateTime();
        $today->setTime(0, 0, 0); // Na7iw l'heures w l'minuti bech n9arnou ken l'youm

        return $this->dateExpiration < $today;
    }

    /**
     * N7assbou 9adech mazel nhar mel abonnement.
     */
    public function getDaysLeft(): int
    {
        if (!$this->dateExpiration) {
            return 0;
        }

        $today = new \DateTime();
        $today->setTime(0, 0, 0);

        // Ken l'date fet, tarja3 0 wala -1 (ma3neha fout)
        if ($this->dateExpiration < $today) {
            return 0;
        }

        $interval = $today->diff($this->dateExpiration);
        return (int) $interval->format('%a');
    }
}