<?php

namespace App\Entity;

use Doctrine\DBAL\Types\Types;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Commande
{
    // =========================================================
    // ID
    // =========================================================

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;


    // =========================================================
    // RELATIONS
    // =========================================================

    #[ORM\ManyToOne(
        targetEntity: Atelier::class,
        inversedBy: 'commandes'
    )]
    #[ORM\JoinColumn(
        name: 'atelier_id',
        referencedColumnName: 'id',
        nullable: true
    )]
    private ?Atelier $atelier = null;


    #[ORM\ManyToOne(
        targetEntity: Client::class,
        inversedBy: 'commandes'
    )]
    #[ORM\JoinColumn(
        name: 'client_id',
        referencedColumnName: 'id',
        nullable: true
    )]
    private ?Client $client = null;


    // =========================================================
    // STOCK
    // =========================================================

    #[ORM\ManyToOne(
        targetEntity: Stock::class
    )]
    #[ORM\JoinColumn(
        name: 'stock_id',
        referencedColumnName: 'id',
        nullable: true,
        onDelete: 'SET NULL'
    )]
    private ?Stock $stock = null;


    // =========================================================
    // CLIENT
    // =========================================================

    #[ORM\Column(length: 100)]
    private ?string $clientName = null;


    #[ORM\Column(length: 30, nullable: true)]
    private ?string $phone = null;


    #[ORM\Column(length: 180, nullable: true)]
    private ?string $email = null;


    #[ORM\Column(length: 255, nullable: true)]
    private ?string $adresse = null;


    // =========================================================
    // COMMANDE
    // =========================================================

    #[ORM\Column(
        length: 255,
        unique: true,
        nullable: true
    )]
    private ?string $reference = null;


    #[ORM\Column(length: 100)]
    private ?string $typeMarbre = null;


    #[ORM\Column(
        length: 100,
        nullable: true
    )]
    private ?string $typeProjet = null;


    #[ORM\Column(
        length: 50,
        nullable: true
    )]
    private ?string $finition = null;


    // =========================================================
    // DIMENSIONS
    // =========================================================

    #[ORM\Column(type: Types::FLOAT)]
    private float $longueur = 0;


    #[ORM\Column(type: Types::FLOAT)]
    private float $largeur = 0;


    #[ORM\Column(type: Types::INTEGER)]
    private int $quantite = 1;


    #[ORM\Column(type: Types::FLOAT)]
    private float $surface = 0;


    // =========================================================
    // PRIX
    // =========================================================

    #[ORM\Column(type: Types::FLOAT)]
    private float $prixM2 = 0;


    #[ORM\Column(type: Types::FLOAT)]
    private float $totalPrice = 0;


    #[ORM\Column(
        type: Types::FLOAT,
        nullable: true
    )]
    private ?float $remise = 0;


    #[ORM\Column(
        type: Types::FLOAT,
        nullable: true
    )]
    private ?float $advance = 0;


    // =========================================================
    // STATUS
    // =========================================================

    #[ORM\Column(length: 50)]
    private string $statut = 'En attente';


    // =========================================================
    // NOTES
    // =========================================================

    #[ORM\Column(
        type: Types::TEXT,
        nullable: true
    )]
    private ?string $notes = null;


    // =========================================================
    // DATES
    // =========================================================

    #[ORM\Column(
        type: Types::DATE_MUTABLE,
        nullable: true
    )]
    private ?\DateTimeInterface $date = null;


    #[ORM\Column(
        type: Types::DATE_MUTABLE,
        nullable: true
    )]
    private ?\DateTimeInterface $livraison = null;


    // =========================================================
    // QR CODE
    // =========================================================

    #[ORM\Column(
        length: 255,
        nullable: true
    )]
    private ?string $qrCode = null;


    // =========================================================
    // QR TOKEN
    // =========================================================

    #[ORM\Column(
        length: 100,
        unique: true,
        nullable: true
    )]
    private ?string $qrToken = null;


    // =========================================================
    // SCHEMA / DESSIN
    // =========================================================

    #[ORM\Column(
        type: Types::JSON,
        nullable: true
    )]
    private ?array $schemaDessin = null;


    // =========================================================
    // CREATED AT
    // =========================================================

    #[ORM\Column]
    private \DateTimeImmutable $createdAt;


    // =========================================================
    // ARCHIVAGE / HISTORIQUE
    // =========================================================

    #[ORM\Column(
        type: Types::DATETIME_IMMUTABLE,
        nullable: true
    )]
    private ?\DateTimeImmutable $archivedAt = null;


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public function __construct()
    {
        $this->createdAt = new \DateTimeImmutable();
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
    // CLIENT RELATION
    // =========================================================

    public function getClient(): ?Client
    {
        return $this->client;
    }


    public function setClient(?Client $client): self
    {
        $this->client = $client;

        return $this;
    }


    // =========================================================
    // STOCK
    // =========================================================

    public function getStock(): ?Stock
    {
        return $this->stock;
    }


    public function setStock(?Stock $stock): self
    {
        $this->stock = $stock;

        return $this;
    }


    // =========================================================
    // CLIENT INFO
    // =========================================================

    public function getClientName(): ?string
    {
        return $this->clientName;
    }


    public function setClientName(?string $clientName): self
    {
        $this->clientName = $clientName;

        return $this;
    }


    public function getPhone(): ?string
    {
        return $this->phone;
    }


    public function setPhone(?string $phone): self
    {
        $this->phone = $phone;

        return $this;
    }


    public function getEmail(): ?string
    {
        return $this->email;
    }


    public function setEmail(?string $email): self
    {
        $this->email = $email;

        return $this;
    }


    public function getAdresse(): ?string
    {
        return $this->adresse;
    }


    public function setAdresse(?string $adresse): self
    {
        $this->adresse = $adresse;

        return $this;
    }


    // =========================================================
    // COMMANDE
    // =========================================================

    public function getReference(): ?string
    {
        return $this->reference;
    }


    public function setReference(?string $reference): self
    {
        $this->reference = $reference;

        return $this;
    }


    public function getTypeMarbre(): ?string
    {
        return $this->typeMarbre;
    }


    public function setTypeMarbre(?string $typeMarbre): self
    {
        $this->typeMarbre = $typeMarbre;

        return $this;
    }


    public function getTypeProjet(): ?string
    {
        return $this->typeProjet;
    }


    public function setTypeProjet(?string $typeProjet): self
    {
        $this->typeProjet = $typeProjet;

        return $this;
    }


    public function getFinition(): ?string
    {
        return $this->finition;
    }


    public function setFinition(?string $finition): self
    {
        $this->finition = $finition;

        return $this;
    }


    // =========================================================
    // DIMENSIONS
    // =========================================================

    public function getLongueur(): float
    {
        return $this->longueur;
    }


    public function setLongueur(float $longueur): self
    {
        $this->longueur = $longueur;

        return $this;
    }


    public function getLargeur(): float
    {
        return $this->largeur;
    }


    public function setLargeur(float $largeur): self
    {
        $this->largeur = $largeur;

        return $this;
    }


    public function getQuantite(): int
    {
        return $this->quantite;
    }


    public function setQuantite(int $quantite): self
    {
        $this->quantite = $quantite;

        return $this;
    }


    public function getSurface(): float
    {
        return $this->surface;
    }


    public function setSurface(float $surface): self
    {
        $this->surface = $surface;

        return $this;
    }


    // =========================================================
    // PRIX
    // =========================================================

    public function getPrixM2(): float
    {
        return $this->prixM2;
    }


    public function setPrixM2(float $prixM2): self
    {
        $this->prixM2 = $prixM2;

        return $this;
    }


    public function getTotalPrice(): float
    {
        return $this->totalPrice;
    }


    public function setTotalPrice(float $totalPrice): self
    {
        $this->totalPrice = $totalPrice;

        return $this;
    }


    public function getRemise(): ?float
    {
        return $this->remise;
    }


    public function setRemise(?float $remise): self
    {
        $this->remise = $remise;

        return $this;
    }


    public function getAdvance(): ?float
    {
        return $this->advance;
    }


    public function setAdvance(?float $advance): self
    {
        $this->advance = $advance;

        return $this;
    }


    // =========================================================
    // RESTE À PAYER
    // =========================================================

    public function getReste(): float
    {
        $total = max(
            0,
            $this->totalPrice
        );

        $advance = max(
            0,
            $this->advance ?? 0
        );

        return round(
            max(
                0,
                $total - $advance
            ),
            2
        );
    }


    // =========================================================
    // STATUS
    // =========================================================

    public function getStatut(): string
    {
        return $this->statut;
    }


    public function setStatut(string $statut): self
    {
        $this->statut = $statut;

        return $this;
    }


    // =========================================================
    // NOTES
    // =========================================================

    public function getNotes(): ?string
    {
        return $this->notes;
    }


    public function setNotes(?string $notes): self
    {
        $this->notes = $notes;

        return $this;
    }


    // =========================================================
    // DATE COMMANDE
    // =========================================================

    public function getDate(): ?\DateTimeInterface
    {
        return $this->date;
    }


    public function setDate(?\DateTimeInterface $date): self
    {
        $this->date = $date;

        return $this;
    }


    // =========================================================
    // DATE LIVRAISON
    // =========================================================

    public function getLivraison(): ?\DateTimeInterface
    {
        return $this->livraison;
    }


    public function setLivraison(
        ?\DateTimeInterface $livraison
    ): self {
        $this->livraison = $livraison;

        return $this;
    }


    // =========================================================
    // QR CODE
    // =========================================================

    public function getQrCode(): ?string
    {
        return $this->qrCode;
    }


    public function setQrCode(?string $qrCode): self
    {
        $this->qrCode = $qrCode;

        return $this;
    }


    // =========================================================
    // QR TOKEN
    // =========================================================

    public function getQrToken(): ?string
    {
        return $this->qrToken;
    }


    public function setQrToken(?string $qrToken): self
    {
        $this->qrToken = $qrToken;

        return $this;
    }


    // =========================================================
    // SCHEMA / DESSIN
    // =========================================================

    public function getSchemaDessin(): ?array
    {
        return $this->schemaDessin;
    }


    public function setSchemaDessin(?array $schemaDessin): self
    {
        $this->schemaDessin = $schemaDessin;

        return $this;
    }


    // =========================================================
    // CREATED AT
    // =========================================================

    public function getCreatedAt(): \DateTimeImmutable
    {
        return $this->createdAt;
    }


    // =========================================================
    // ARCHIVED AT
    // =========================================================

    public function getArchivedAt(): ?\DateTimeImmutable
    {
        return $this->archivedAt;
    }


    public function setArchivedAt(
        ?\DateTimeImmutable $archivedAt
    ): self {
        $this->archivedAt = $archivedAt;

        return $this;
    }
}