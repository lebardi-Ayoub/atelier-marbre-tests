<?php

namespace App\Controller;

use App\Entity\ContactMessage;
use App\Repository\ContactMessageRepository;
use Doctrine\ORM\EntityManagerInterface;
use Symfony\Bundle\FrameworkBundle\Controller\AbstractController;
use Symfony\Component\HttpFoundation\JsonResponse;
use Symfony\Component\HttpFoundation\Request;
use Symfony\Component\Mailer\MailerInterface;
use Symfony\Component\Mime\Email;
use Symfony\Component\Routing\Attribute\Route;

class ContactController extends AbstractController
{
    #[Route('/api/contact', name: 'app_contact', methods: ['POST'])]
    public function contact(
        Request $request, 
        MailerInterface $mailer, 
        EntityManagerInterface $em
    ): JsonResponse {
        $data = json_decode($request->getContent(), true);

        if (!is_array($data)) {
            return $this->json(['success' => false, 'message' => 'JSON invalide'], 400);
        }

        $nom = trim($data['nom'] ?? '');
        $email = trim($data['email'] ?? '');
        $telephone = trim($data['telephone'] ?? '');
        $messageText = trim($data['message'] ?? '');

        if (!$nom || !$email || !$telephone) {
            return $this->json(['success' => false, 'message' => 'Veuillez remplir tous les champs obligatoires.'], 400);
        }

        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            return $this->json(['success' => false, 'message' => 'Adresse email invalide.'], 400);
        }

        // 1. SAUVEGARDE DANS LA BASE DE DONNÉES
        $contactMessage = new ContactMessage();
        $contactMessage->setNom($nom);
        $contactMessage->setEmail($email);
        $contactMessage->setTelephone($telephone);
        $contactMessage->setMessage($messageText);
        
        $em->persist($contactMessage);
        $em->flush();

        // 2. ENVOI D'EMAIL (Optionnel, si le mailer est configuré)
        try {
            $adminEmail = 'ahmed3amar08@gmail.com'; // BADEL HEDHA B EMAIL MTE3EK
            $emailMessage = (new Email())
                ->from('noreply@atelier-marbre.tn') 
                ->to($adminEmail)
                ->subject('Nouvelle demande de contact - ' . $nom)
                ->html("<h2>Nouvelle demande</h2><p><b>Nom:</b> {$nom}</p><p><b>Email:</b> {$email}</p><p><b>Tel:</b> {$telephone}</p><p><b>Msg:</b> {$messageText}</p>");

            $mailer->send($emailMessage);
        } catch (\Throwable $e) {
            // Ken el email t5assar, el demande 5admet f DB 3adi
        }

        return $this->json([
            'success' => true,
            'message' => 'Votre message a été envoyé avec succès. Nous vous contacterons bientôt.'
        ]);
    }

    // =========================================================
    // ROUTES ADMIN (Bch tchouf el messages)
    // =========================================================
    #[Route('/api/admin/contact-messages', name: 'app_admin_contact_index', methods: ['GET'])]
    public function index(ContactMessageRepository $repo): JsonResponse
    {
        if (!$this->isGranted('ROLE_ADMIN')) {
            return $this->json(['success' => false, 'message' => 'Accès refusé'], 403);
        }

        $messages = $repo->findBy([], ['createdAt' => 'DESC']);
        
        $data = array_map(function($m) {
            return [
                'id' => $m->getId(),
                'nom' => $m->getNom(),
                'email' => $m->getEmail(),
                'telephone' => $m->getTelephone(),
                'message' => $m->getMessage(),
                'createdAt' => $m->getCreatedAt()->format('Y-m-d H:i'),
                'isRead' => $m->isRead(),
            ];
        }, $messages);

        return $this->json(['success' => true, 'messages' => $data]);
    }

    #[Route('/api/admin/contact-messages/{id}/read', name: 'app_admin_contact_read', methods: ['PUT'])]
    public function markAsRead(int $id, ContactMessageRepository $repo, EntityManagerInterface $em): JsonResponse
    {
        if (!$this->isGranted('ROLE_ADMIN')) return $this->json(['message' => 'Accès refusé'], 403);
        
        $msg = $repo->find($id);
        if ($msg) {
            $msg->setIsRead(true);
            $em->flush();
        }
        return $this->json(['success' => true]);
    }

    #[Route('/api/admin/contact-messages/{id}', name: 'app_admin_contact_delete', methods: ['DELETE'])]
    public function delete(int $id, ContactMessageRepository $repo, EntityManagerInterface $em): JsonResponse
    {
        if (!$this->isGranted('ROLE_ADMIN')) return $this->json(['message' => 'Accès refusé'], 403);
        
        $msg = $repo->find($id);
        if ($msg) {
            $em->remove($msg);
            $em->flush();
        }
        return $this->json(['success' => true]);
    }
}