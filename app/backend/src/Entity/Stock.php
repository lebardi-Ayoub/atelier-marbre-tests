<?php

namespace App\Entity;

use App\Repository\StockRepository;
use Doctrine\ORM\Mapping as ORM;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity(repositoryClass: StockRepository::class)]
#[ORM\HasLifecycleCallbacks]
class Stock
{
    // =========================================================
    // ID
    // =========================================================

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['stock:read'])]
    private ?int $id = null;


    // =========================================================
    // ATELIER
    // =========================================================

    #[ORM\ManyToOne(
        targetEntity: Atelier::class,
        inversedBy: 'stocks'
    )]
    #[ORM\JoinColumn(
        name: 'atelier_id',
        referencedColumnName: 'id',
        nullable: false,
        onDelete: 'CASCADE'
    )]
    #[Groups(['stock:read'])]
    private ?Atelier $atelier = null;


    // =========================================================
    // TYPE MARBRE
    // =========================================================

    #[ORM\Column(length: 200)]
    #[Groups(['stock:read'])]
    private ?string $typeMarbre = null;


    // =========================================================
    // IMAGE
    // =========================================================

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['stock:read'])]
    private ?string $image = null;


    // =========================================================
    // PRIX UNITAIRE
    // =========================================================

    #[ORM\Column(type: 'float')]
    #[Groups(['stock:read'])]
    private float $prixUnitaire = 0.0;


    // =========================================================
    // LONGUEUR EN CM
    // =========================================================

    #[ORM\Column(type: 'float')]
    #[Groups(['stock:read'])]
    private float $longueur = 0.0;


    // =========================================================
    // LARGEUR EN CM
    // =========================================================

    #[ORM\Column(type: 'float')]
    #[Groups(['stock:read'])]
    private float $largeur = 0.0;


    // =========================================================
    // QUANTITÉ
    // =========================================================

    #[ORM\Column(type: 'integer')]
    #[Groups(['stock:read'])]
    private int $quantite = 0;


    // =========================================================
    // SURFACE TOTALE EN M²
    // =========================================================

    #[ORM\Column(type: 'float')]
    #[Groups(['stock:read'])]
    private float $surfaceTotale = 0.0;


    // =========================================================
    // SURFACE UTILISÉE EN M²
    // =========================================================

    #[ORM\Column(type: 'float')]
    #[Groups(['stock:read'])]
    private float $surfaceUtilisee = 0.0;


    // =========================================================
    // SURFACE DISPONIBLE EN M²
    // =========================================================

    #[ORM\Column(type: 'float')]
    #[Groups(['stock:read'])]
    private float $surfaceDisponible = 0.0;


    // =========================================================
    // CONSTRUCTEUR
    // =========================================================

    public function __construct()
    {
        $this->prixUnitaire = 0.0;
        $this->longueur = 0.0;
        $this->largeur = 0.0;
        $this->quantite = 0;
        $this->surfaceTotale = 0.0;
        $this->surfaceUtilisee = 0.0;
        $this->surfaceDisponible = 0.0;
    }


    // =========================================================
    // ID
    // =========================================================

    public function getId(): ?int
    {
        return $this->id;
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


    // =========================================================
    // TYPE MARBRE
    // =========================================================

    public function getTypeMarbre(): ?string
    {
        return $this->typeMarbre;
    }

    public function setTypeMarbre(?string $typeMarbre): self
    {
        $this->typeMarbre = $typeMarbre;

        return $this;
    }


    // =========================================================
    // IMAGE
    // =========================================================

    public function getImage(): ?string
    {
        return $this->image;
    }

    public function setImage(?string $image): self
    {
        $this->image = $image;

        return $this;
    }


    // =========================================================
    // PRIX
    // =========================================================

    public function getPrixUnitaire(): float
    {
        return $this->prixUnitaire;
    }

    public function setPrixUnitaire(float $prixUnitaire): self
    {
        $this->prixUnitaire = max(
            0,
            $prixUnitaire
        );

        return $this;
    }


    // =========================================================
    // LONGUEUR
    // =========================================================

    public function getLongueur(): float
    {
        return $this->longueur;
    }

    public function setLongueur(float $longueur): self
    {
        $this->longueur = max(
            0,
            $longueur
        );

        return $this;
    }


    // =========================================================
    // LARGEUR
    // =========================================================

    public function getLargeur(): float
    {
        return $this->largeur;
    }

    public function setLargeur(float $largeur): self
    {
        $this->largeur = max(
            0,
            $largeur
        );

        return $this;
    }


    // =========================================================
    // QUANTITÉ
    // =========================================================

    public function getQuantite(): int
    {
        return $this->quantite;
    }

    public function setQuantite(int $quantite): self
    {
        $this->quantite = max(
            0,
            $quantite
        );

        return $this;
    }


    // =========================================================
    // SURFACE TOTALE
    // =========================================================

    public function getSurfaceTotale(): float
    {
        return $this->surfaceTotale;
    }

    public function setSurfaceTotale(float $surfaceTotale): self
    {
        $this->surfaceTotale = max(
            0,
            round($surfaceTotale, 4)
        );

        return $this;
    }


    // =========================================================
    // SURFACE UTILISÉE
    // =========================================================

    public function getSurfaceUtilisee(): float
    {
        return $this->surfaceUtilisee;
    }

    public function setSurfaceUtilisee(float $surfaceUtilisee): self
    {
        $this->surfaceUtilisee = max(
            0,
            round($surfaceUtilisee, 4)
        );

        return $this;
    }


    // =========================================================
    // SURFACE DISPONIBLE
    // =========================================================

    public function getSurfaceDisponible(): float
    {
        return $this->surfaceDisponible;
    }

    public function setSurfaceDisponible(float $surfaceDisponible): self
    {
        $this->surfaceDisponible = max(
            0,
            round($surfaceDisponible, 4)
        );

        return $this;
    }


    // =========================================================
    // CALCUL SURFACE
    //
    // LONGUEUR × LARGEUR = CM²
    //
    // CM² / 10 000 = M²
    //
    // M² × QUANTITÉ = SURFACE TOTALE
    //
    // Exemple :
    //
    // 1000 × 1000 = 1 000 000 cm²
    //
    // 1 000 000 / 10 000 = 100 m²
    //
    // 100 × 1 = 100 m²
    // =========================================================

    public function calculateSurface(): void
    {
        $longueur = max(
            0,
            (float) $this->longueur
        );

        $largeur = max(
            0,
            (float) $this->largeur
        );

        $quantite = max(
            0,
            (int) $this->quantite
        );

        $surfaceUnePlaque =
            (
                $longueur *
                $largeur
            ) / 10000;

        $this->surfaceTotale = round(
            $surfaceUnePlaque * $quantite,
            4
        );

        $this->updateStock();
    }


    // =========================================================
    // CALCUL STOCK
    // =========================================================

    public function updateStock(): void
    {
        $surfaceTotale = max(
            0,
            (float) $this->surfaceTotale
        );

        $surfaceUtilisee = max(
            0,
            (float) $this->surfaceUtilisee
        );

        $this->surfaceDisponible = round(
            max(
                0,
                $surfaceTotale - $surfaceUtilisee
            ),
            4
        );
    }


    // =========================================================
    // PRE PERSIST / PRE UPDATE
    // =========================================================

    #[ORM\PrePersist]
    #[ORM\PreUpdate]
    public function autoUpdate(): void
    {
        $this->calculateSurface();
    }
}