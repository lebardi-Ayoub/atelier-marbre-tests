<?php

namespace App\Entity;

use Doctrine\ORM\Mapping as ORM;
use Doctrine\Common\Collections\ArrayCollection;
use Doctrine\Common\Collections\Collection;
use Symfony\Component\Serializer\Annotation\Groups;

#[ORM\Entity]
class Atelier
{
    // =========================================================
    // ID
    // =========================================================

    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column]
    #[Groups(['atelier:read'])]
    private ?int $id = null;


    // =========================================================
    // BASIC INFO
    // =========================================================

    #[ORM\Column(length: 100)]
    #[Groups(['atelier:read'])]
    private ?string $name = null;

    #[ORM\Column(length: 180, unique: true)]
    #[Groups(['atelier:read'])]
    private ?string $email = null;

    #[ORM\Column(length: 20, nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $phone = null;


    // =========================================================
    // ATELIER STATUS
    // =========================================================

    #[ORM\Column(type: 'boolean')]
    #[Groups(['atelier:read'])]
    private bool $isOpen = true;


    // =========================================================
    // LOCATION
    // =========================================================

    #[ORM\Column(length: 255, nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $adresse = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $ville = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $gouvernorat = null;

    #[ORM\Column(length: 20, nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $codePostal = null;


    // =========================================================
    // EXTRA INFO
    // =========================================================

    #[ORM\Column(type: 'text', nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $description = null;

    #[ORM\Column(length: 100, nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $responsableNom = null;

    #[ORM\Column(length: 20, nullable: true)]
    #[Groups(['atelier:read'])]
    private ?string $responsablePhone = null;


    // =========================================================
    // RELATION USERS (MOHIM: Baddelna OneToOne l OneToMany)
    // =========================================================

    #[ORM\OneToMany(
        mappedBy: 'atelier',
        targetEntity: User::class,
        cascade: ['persist', 'remove'],
        orphanRemoval: true
    )]
    private Collection $users;


    // =========================================================
    // RELATION ABONNEMENTS
    // =========================================================

    #[ORM\OneToMany(
        mappedBy: 'atelier',
        targetEntity: Abonnement::class,
        cascade: ['persist', 'remove']
    )]
    private Collection $abonnements;


    // =========================================================
    // RELATION CLIENTS
    // =========================================================

    #[ORM\OneToMany(
        mappedBy: 'atelier',
        targetEntity: Client::class,
        cascade: ['persist', 'remove']
    )]
    private Collection $clients;


    // =========================================================
    // RELATION COMMANDES
    // =========================================================

    #[ORM\OneToMany(
        mappedBy: 'atelier',
        targetEntity: Commande::class,
        cascade: ['persist', 'remove']
    )]
    private Collection $commandes;


    // =========================================================
    // RELATION STOCKS
    // =========================================================

    #[ORM\OneToMany(
        mappedBy: 'atelier',
        targetEntity: Stock::class,
        cascade: ['persist', 'remove'],
        orphanRemoval: true
    )]
    private Collection $stocks;


    // =========================================================
    // CONSTRUCTOR
    // =========================================================

    public function __construct()
    {
        $this->users = new ArrayCollection(); // 👈 ZIDNA HEDHA
        $this->abonnements = new ArrayCollection();
        $this->clients = new ArrayCollection();
        $this->commandes = new ArrayCollection();
        $this->stocks = new ArrayCollection();

        // Nouvel atelier = ouvert par défaut
        $this->isOpen = true;
    }


    // =========================================================
    // ID
    // =========================================================

    public function getId(): ?int
    {
        return $this->id;
    }


    // =========================================================
    // BASIC INFO
    // =========================================================

    public function getName(): ?string
    {
        return $this->name;
    }

    public function setName(?string $name): self
    {
        $this->name = $name;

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


    public function getPhone(): ?string
    {
        return $this->phone;
    }

    public function setPhone(?string $phone): self
    {
        $this->phone = $phone;

        return $this;
    }


    // =========================================================
    // ATELIER STATUS
    // =========================================================

    public function isOpen(): bool
    {
        return $this->isOpen;
    }

    public function setIsOpen(bool $isOpen): self
    {
        $this->isOpen = $isOpen;

        return $this;
    }


    // =========================================================
    // LOCATION
    // =========================================================

    public function getAdresse(): ?string
    {
        return $this->adresse;
    }

    public function setAdresse(?string $adresse): self
    {
        $this->adresse = $adresse;

        return $this;
    }


    public function getVille(): ?string
    {
        return $this->ville;
    }

    public function setVille(?string $ville): self
    {
        $this->ville = $ville;

        return $this;
    }


    public function getGouvernorat(): ?string
    {
        return $this->gouvernorat;
    }

    public function setGouvernorat(?string $gouvernorat): self
    {
        $this->gouvernorat = $gouvernorat;

        return $this;
    }


    public function getCodePostal(): ?string
    {
        return $this->codePostal;
    }

    public function setCodePostal(?string $codePostal): self
    {
        $this->codePostal = $codePostal;

        return $this;
    }


    // =========================================================
    // EXTRA INFO
    // =========================================================

    public function getDescription(): ?string
    {
        return $this->description;
    }

    public function setDescription(?string $description): self
    {
        $this->description = $description;

        return $this;
    }


    public function getResponsableNom(): ?string
    {
        return $this->responsableNom;
    }

    public function setResponsableNom(?string $responsableNom): self
    {
        $this->responsableNom = $responsableNom;

        return $this;
    }


    public function getResponsablePhone(): ?string
    {
        return $this->responsablePhone;
    }

    public function setResponsablePhone(?string $responsablePhone): self
    {
        $this->responsablePhone = $responsablePhone;

        return $this;
    }


    // =========================================================
    // USERS (MOHIM: Baddelna l'logique lkol)
    // =========================================================

    /**
     * @return Collection<int, User>
     */
    public function getUsers(): Collection
    {
        return $this->users;
    }

    public function addUser(User $user): self
    {
        if (!$this->users->contains($user)) {
            $this->users->add($user);
            $user->setAtelier($this);
        }

        return $this;
    }

    public function removeUser(User $user): self
    {
        if ($this->users->removeElement($user)) {
            // set the owning side to null (unless already changed)
            if ($user->getAtelier() === $this) {
                $user->setAtelier(null);
            }
        }

        return $this;
    }


    // =========================================================
    // ABONNEMENTS
    // =========================================================

    public function getAbonnements(): Collection
    {
        return $this->abonnements;
    }

    public function addAbonnement(Abonnement $abonnement): self
    {
        if (!$this->abonnements->contains($abonnement)) {
            $this->abonnements->add($abonnement);
            $abonnement->setAtelier($this);
        }

        return $this;
    }

    public function removeAbonnement(Abonnement $abonnement): self
    {
        if ($this->abonnements->removeElement($abonnement)) {
            if ($abonnement->getAtelier() === $this) {
                $abonnement->setAtelier(null);
            }
        }

        return $this;
    }


    // =========================================================
    // CLIENTS
    // =========================================================

    public function getClients(): Collection
    {
        return $this->clients;
    }

    public function addClient(Client $client): self
    {
        if (!$this->clients->contains($client)) {
            $this->clients->add($client);
            $client->setAtelier($this);
        }

        return $this;
    }

    public function removeClient(Client $client): self
    {
        if ($this->clients->removeElement($client)) {
            if ($client->getAtelier() === $this) {
                $client->setAtelier(null);
            }
        }

        return $this;
    }


    // =========================================================
    // COMMANDES
    // =========================================================

    public function getCommandes(): Collection
    {
        return $this->commandes;
    }

    public function addCommande(Commande $commande): self
    {
        if (!$this->commandes->contains($commande)) {
            $this->commandes->add($commande);
            $commande->setAtelier($this);
        }

        return $this;
    }

    public function removeCommande(Commande $commande): self
    {
        if ($this->commandes->removeElement($commande)) {
            if ($commande->getAtelier() === $this) {
                $commande->setAtelier(null);
            }
        }

        return $this;
    }


    // =========================================================
    // STOCKS
    // =========================================================

    public function getStocks(): Collection
    {
        return $this->stocks;
    }

    public function addStock(Stock $stock): self
    {
        if (!$this->stocks->contains($stock)) {
            $this->stocks->add($stock);
            $stock->setAtelier($this);
        }

        return $this;
    }

    public function removeStock(Stock $stock): self
    {
        if ($this->stocks->removeElement($stock)) {
            if ($stock->getAtelier() === $this) {
                $stock->setAtelier(null);
            }
        }

        return $this;
    }
}