<?php

namespace App\Repository;

use App\Entity\Abonnement;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

/**
 * @extends ServiceEntityRepository<Abonnement>
 */
class AbonnementRepository extends ServiceEntityRepository
{
    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Abonnement::class);
    }

    /**
     * Retourne tous les abonnements avec leur atelier.
     */
    public function findAllWithAtelier(): array
    {
        return $this->createQueryBuilder('a')
            ->leftJoin('a.atelier', 'atelier')
            ->addSelect('atelier')
            ->orderBy('a.id', 'DESC')
            ->getQuery()
            ->getResult();
    }
}