<?php

namespace App\Repository;

use App\Entity\Atelier;
use Doctrine\Bundle\DoctrineBundle\Repository\ServiceEntityRepository;
use Doctrine\Persistence\ManagerRegistry;

class AtelierRepository extends ServiceEntityRepository
{

    public function __construct(ManagerRegistry $registry)
    {
        parent::__construct($registry, Atelier::class);
    }



    /**
     * Find Atelier by name
     */
    public function findByName(string $name): ?Atelier
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.name = :name')
            ->setParameter('name', $name)
            ->getQuery()
            ->getOneOrNullResult();
    }



    /**
     * Find Atelier by phone
     */
    public function findByPhone(string $phone): ?Atelier
    {
        return $this->createQueryBuilder('a')
            ->andWhere('a.phone = :phone')
            ->setParameter('phone', $phone)
            ->getQuery()
            ->getOneOrNullResult();
    }



    /**
     * Search ateliers
     */
    public function search(string $value): array
    {
        return $this->createQueryBuilder('a')
            ->where('a.name LIKE :value')
            ->orWhere('a.adresse LIKE :value')
            ->orWhere('a.phone LIKE :value')
            ->setParameter(
                'value',
                '%'.$value.'%'
            )
            ->orderBy('a.id','DESC')
            ->getQuery()
            ->getResult();
    }



    /**
     * Get latest ateliers
     */
    public function latest(): array
    {
        return $this->createQueryBuilder('a')
            ->orderBy('a.createdAt','DESC')
            ->getQuery()
            ->getResult();
    }

}