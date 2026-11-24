<?php

namespace App\Controller;

use App\Entity\Commande;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\Routing\Attribute\Route;

#[Route('/api/tracking')]
class TrackingController extends AbstractController
{
    #[Route('/{id}', name: 'tracking_show', methods: ['GET'])]
    public function show(Commande $commande): JsonResponse
    {
        return $this->json([

            // Informations générales
            "id" => $commande->getId(),
            "reference" => $commande->getReference(),

            // Client
            "clientName" => $commande->getClientName(),
            "phone" => $commande->getPhone(),
            "email" => $commande->getEmail(),
            "adresse" => $commande->getAdresse(),

            // Commande
            "typeMarbre" => $commande->getTypeMarbre(),
            "typeProjet" => $commande->getTypeProjet(),
            "finition" => $commande->getFinition(),

            // Dimensions
            "longueur" => $commande->getLongueur(),
            "largeur" => $commande->getLargeur(),
            "quantite" => $commande->getQuantite(),
            "surface" => $commande->getSurface(),

            // Prix
            "prixM2" => $commande->getPrixM2(),
            "totalPrice" => $commande->getTotalPrice(),
            "advance" => $commande->getAdvance(),
            "remise" => $commande->getRemise(),

            // État
            "statut" => $commande->getStatut(),
            "notes" => $commande->getNotes(),

            // Dates
            "date" => $commande->getDate()?->format('Y-m-d'),
            "livraison" => $commande->getLivraison()?->format('Y-m-d'),
            "createdAt" => $commande->getCreatedAt()->format('Y-m-d H:i'),

            // QR Code
            "qrCode" => $commande->getQrCode(),
            "qrImage" => "/uploads/qrcode/" . $commande->getQrCode(),
        ]);
    }
}