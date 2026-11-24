<?php

namespace App\Controller;

use App\Repository\UserRepository;
use App\Repository\CommandeRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

class DashboardController extends AbstractController
{
    #[Route('/api/admin/dashboard', methods: ['GET'])]
    public function index(
        UserRepository $userRepo,
        CommandeRepository $commandeRepo,
        EntityManagerInterface $em
    ): JsonResponse {
        $usersCount = $userRepo->count([]);
        $commandesCount = $commandeRepo->count([]);

        // 1. Chiffre d'affaires total
        $totalRevenue = $em->createQueryBuilder()
            ->select('SUM(p.montant)')
            ->from('App\Entity\PaiementAbonnement', 'p')
            ->where('p.statut = :statut')
            ->setParameter('statut', 'Payé')
            ->getQuery()
            ->getSingleScalarResult() ?? 0;

        // 2. El Revenus m9assmin 3la les 6 chhour (dynamique)
        $chartData = [];
        $moisFr = ['01'=>'Janvier','02'=>'Février','03'=>'Mars','04'=>'Avril','05'=>'Mai','06'=>'Juin','07'=>'Juillet','08'=>'Août','09'=>'Septembre','10'=>'Octobre','11'=>'Novembre','12'=>'Décembre'];

        // Nbadou mel 5 chhour l 9dom 7atta l chhar l 7ali
        for ($i = 5; $i >= 0; $i--) {
            $date = new \DateTime("first day of -{$i} months");
            $monthName = $moisFr[$date->format('m')];
            
            $startOfMonth = clone $date;
            $startOfMonth->setTime(0, 0, 0);
            
            $endOfMonth = clone $date;
            $endOfMonth->modify('last day of this month')->setTime(23, 59, 59);

            // Njibou el flous mte3 had el chhar
            $monthRevenue = $em->createQueryBuilder()
                ->select('SUM(p.montant)')
                ->from('App\Entity\PaiementAbonnement', 'p')
                ->where('p.statut = :statut')
                ->andWhere('p.datePaiement >= :start')
                ->andWhere('p.datePaiement <= :end')
                ->setParameter('statut', 'Payé')
                ->setParameter('start', $startOfMonth)
                ->setParameter('end', $endOfMonth)
                ->getQuery()
                ->getSingleScalarResult() ?? 0;

            $chartData[] = [
                'name' => $monthName,
                'revenus' => (float) $monthRevenue
            ];
        }

        return $this->json([
            'users' => $usersCount,
            'commandes' => $commandesCount,
            'revenue' => (float) $totalRevenue,
            'chartData' => $chartData,
        ]);
    }
}