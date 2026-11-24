<?php

namespace App\Enum;

enum PaymentStatus: string
{
    case PENDING = 'pending';   // مازال ما خلّصش
    case PARTIAL = 'partial';   // خلّص avance فقط
    case PAID = 'paid';         // خلّص كامل
}