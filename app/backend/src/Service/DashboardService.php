<?php

namespace App\Service;

use App\Repository\ClientRepository;
use App\Repository\CommandeRepository;

class DashboardService
{
    public function __construct(
        private ClientRepository $clientRepository,
        private CommandeRepository $commandeRepository
    ) {}

    public function getStats(): array
    {
        return [
            'clients' => $this->clientRepository->count([]),
            'commandes' => $this->commandeRepository->count([]),
        ];
    }
}