<?php

namespace App\Service;

use App\Entity\Commande;
use App\Entity\Payment;
use App\Enum\PaymentMethod;
use App\Enum\PaymentStatus;
use Doctrine\ORM\EntityManagerInterface;

class PaymentService
{
    public function __construct(private EntityManagerInterface $em) {}

    public function createForCommande(Commande $commande, float $advance = 0): Payment
    {
        $payment = new Payment();

        $total = $commande->getPrixTotal();

        $payment->setAmount($total);
        $payment->setAdvance($advance);

        $reste = $total - $advance;
        $payment->setReste(max(0, $reste));

        $payment->setMethod(PaymentMethod::CASH_ON_DELIVERY);

        // 🧠 status logic
        if ($advance <= 0) {
            $payment->setStatus(PaymentStatus::PENDING);
        } elseif ($advance < $total) {
            $payment->setStatus(PaymentStatus::PARTIAL);
        } else {
            $payment->setStatus(PaymentStatus::PAID);
        }

        $payment->setCommande($commande);

        $this->em->persist($payment);
        $this->em->flush();

        return $payment;
    }

    public function addAdvance(Payment $payment, float $amount): Payment
    {
        $newAdvance = $payment->getAdvance() + $amount;

        $payment->setAdvance($newAdvance);

        $reste = $payment->getAmount() - $newAdvance;
        $payment->setReste(max(0, $reste));

        if ($reste <= 0) {
            $payment->setStatus(PaymentStatus::PAID);
            $payment->setReste(0);
        } else {
            $payment->setStatus(PaymentStatus::PARTIAL);
        }

        $this->em->flush();

        return $payment;
    }
}