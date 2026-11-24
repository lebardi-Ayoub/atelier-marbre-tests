<?php

namespace App\Enum;

enum CommandeStatus: string
{
    case ATTENTE = 'attente';           // commande جديدة
    case EN_PRODUCTION = 'en_production'; // atelier يخدم عليها
    case LIVREE = 'livree';             // تسلمت
}