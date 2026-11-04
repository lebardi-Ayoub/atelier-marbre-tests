# Plan de Test - Application Atelier Marbre

## 1. Périmètre du test
L'objectif est de valider le parcours critique de la commande et la sécurité des accès. 
**Ce qui est testé** : Authentification, Gestion des commandes, API REST, Blocage des abonnements expirés.
**Ce qui n'est pas testé** : Paiement en ligne réel (hors périmètre), Design responsive sur toutes les tablettes du marché.

## 2. Niveaux de test
- **Tests Unitaires** : Vérification des fonctions de calcul (ex: surface, prix, dates d'expiration).
- **Tests d'Intégration** : Vérification de la base de données (ex: décrémentation du stock après une commande).
- **Tests API REST** : Vérification des codes HTTP (200, 401, 403, 400) via Postman.
- **Tests E2E (Bout en bout)** : Parcours client complet (Connexion -> Création de commande -> Génération du QR Code).

## 3. Environnement de test
- **OS** : Windows 10 / 11
- **Navigateur** : Google Chrome (mode desktop et mobile via DevTools)
- **Backend** : Symfony 6.4 (port 8000)
- **Frontend** : React 18 (Vite, port 5173)
- **Base de données** : MySQL (marbre_db)

## 4. Critères d'entrée et de sortie
- **Critères d'entrée** : L'application est déployée en local, la base de données est remplie avec des données de test (1 Admin, 1 Atelier, 1 Client).
- **Critères de sortie** : 100% des tests critiques (R1, R2, R3) sont exécutés. Aucun défaut de sévérité "Bloquant" ou "Critique" n'est ouvert.

## 5. Outils utilisés
- **Tests Unitaires / Intégration** : Vitest (pour React) et PHPUnit (pour Symfony).
- **Tests API** : Postman.
- **Tests E2E** : Playwright (ou Cypress).
- **Gestion des anomalies** : GitHub Issues.