# Fiche Projet : Test et Validation - Atelier Marbre

## 1. Contexte
Adaptation du mini-projet RéclaGest pour tester l'application **Atelier Marbre**.
L'application permet aux clients de commander des pièces en marbre, de suivre l'état de leur commande, et aux ateliers de gérer leur stock et leurs commandes.

## 2. Environnement technique
- **Frontend** : React.js (Vite), CSS
- **Backend** : Symfony (PHP), API REST
- **Base de données** : MySQL

## 3. Règles métier adaptées (Mapping avec RéclaGest)
- **Réclamation** = Commande (ex: Cuisine - Marbre Blanc, 128x60).
- **Client** = Utilisateur avec ROLE_CLIENT (ne voit que ses commandes).
- **Agent** = Utilisateur avec ROLE_ATELIER (gère les commandes de son atelier).
- **Admin** = Gère les ateliers, les abonnements et les utilisateurs.
- **Statuts** : En attente → En fabrication → Terminée → Livrée.
- **Contrainte de surface** : Une commande ne peut pas dépasser la surface disponible dans le stock.
- **Abonnement** : L'atelier ne peut pas créer de commande si son abonnement est expiré.