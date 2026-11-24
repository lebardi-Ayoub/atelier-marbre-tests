<?php

namespace App\Service;

use App\Entity\Commande;

class PdfGenerator
{
    public function generateDevis(Commande $commande): string
    {
        return '';
    }

    public function generateFacture(Commande $commande): string
    {
        return '';
    }
}