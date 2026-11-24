<?php

namespace App\Entity;

use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
class Client
{
    // =========================================================
    // ID
    // =========================================================

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    private ?int $id = null;


    // =========================================================
    // NOM
    // =========================================================

    #[ORM\Column(length: 100)]
    private ?string $name = null;


    // =========================================================
    // TELEPHONE
    // =========================================================

    #[ORM\Column(length: 20, unique: true)]
    private ?string $phone = null;


    // =========================================================
    // ADRESSE
    // =========================================================

    #[ORM\Column(length: 255)]
    private ?string $adresse = null;


    // =========================================================
    // ATELIER
    // =========================================================

    #[ORM\ManyToOne(
        targetEntity: Atelier::class,
        inversedBy: 'clients'
    )]
    #[ORM\JoinColumn(
        name: 'atelier_id',
        referencedColumnName: 'id',
        nullable: false,
        onDelete: 'CASCADE'
    )]
    private ?Atelier $atelier = null;


    // =========================================================
    // COMMANDES
    // =========================================================

    #[ORM\OneToMany(
        mappedBy: 'client',
        targetEntity: Commande::class
    )]
    private Collection $commandes;


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public function __construct()
    {
        $this->commandes = new ArrayCollection();
    }


    // =========================================================
    // GET ID
    // =========================================================

    public function getId(): ?int
    {
        return $this->id;
    }


    // =========================================================
    // GET NAME
    // =========================================================

    public function getName(): ?string
    {
        return $this->name;
    }


    // =========================================================
    // SET NAME
    // =========================================================

    public function setName(string $name): self
    {
        $this->name = trim($name);

        return $this;
    }


    // =========================================================
    // GET PHONE
    // =========================================================

    public function getPhone(): ?string
    {
        return $this->phone;
    }


    // =========================================================
    // SET PHONE
    // =========================================================

    public function setPhone(string $phone): self
    {
        $this->phone = trim($phone);

        return $this;
    }


    // =========================================================
    // GET ADRESSE
    // =========================================================

    public function getAdresse(): ?string
    {
        return $this->adresse;
    }


    // =========================================================
    // SET ADRESSE
    // =========================================================

    public function setAdresse(string $adresse): self
    {
        $this->adresse = trim($adresse);

        return $this;
    }


    // =========================================================
    // GET ATELIER
    // =========================================================

    public function getAtelier(): ?Atelier
    {
        return $this->atelier;
    }


    // =========================================================
    // SET ATELIER
    // =========================================================

    public function setAtelier(?Atelier $atelier): self
    {
        $this->atelier = $atelier;

        return $this;
    }


    // =========================================================
    // GET COMMANDES
    // =========================================================

    /**
     * @return Collection<int, Commande>
     */
    public function getCommandes(): Collection
    {
        return $this->commandes;
    }


    // =========================================================
    // ADD COMMANDE
    // =========================================================

    public function addCommande(Commande $commande): self
    {
        if (!$this->commandes->contains($commande)) {
            $this->commandes->add($commande);
        }

        if ($commande->getClient() !== $this) {
            $commande->setClient($this);
        }

        return $this;
    }


    // =========================================================
    // REMOVE COMMANDE
    // =========================================================

    public function removeCommande(Commande $commande): self
    {
        if ($this->commandes->removeElement($commande)) {

            if ($commande->getClient() === $this) {
                $commande->setClient(null);
            }
        }

        return $this;
    }
}