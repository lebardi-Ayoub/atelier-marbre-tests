# Catalogue des cas de test — RéclaGest / Atelier Marbre

**Semaine 4 — Conception des cas de test**
**Référentiel :** règles métier du mini-projet (section 1.2)

## 1. Authentification

| ID | Description | Préconditions | Données | Étapes | Résultat attendu | Type |
|---|---|---|---|---|---|---|
| TC-01 | Connexion valide | Utilisateur existant | email valide + mot de passe valide | 1. Ouvrir /login 2. Saisir email 3. Saisir mot de passe 4. Cliquer Se connecter | Redirection vers le dashboard | Positif |
| TC-02 | Connexion email invalide | — | email inexistant + mot de passe valide | Mêmes étapes | Message d'erreur, pas de redirection | Négatif |
| TC-03 | Connexion mot de passe invalide | Utilisateur existant | email valide + mauvais mot de passe | Mêmes étapes | Message d'erreur, pas de redirection | Négatif |
| TC-04 | Connexion champs vides | — | email vide + mot de passe vide | Cliquer Se connecter sans saisir | Validation côté client, pas d'appel serveur | Limite |

## 2. Création d'une réclamation — Titre (5 à 100 caractères)

| ID | Description | Données | Résultat attendu | Type |
|---|---|---|---|---|
| TC-05 | Titre 4 caractères (sous la limite) | titre = "abcd" | Rejet : longueur minimale 5 | Limite invalide |
| TC-06 | Titre 5 caractères (limite basse) | titre = "abcde" | Accepté | Limite valide |
| TC-07 | Titre 100 caractères (limite haute) | titre = 100 caractères | Accepté | Limite valide |
| TC-08 | Titre 101 caractères (au-dessus) | titre = 101 caractères | Rejet : longueur maximale 100 | Limite invalide |

## 3. Création d'une réclamation — Description (10 à 1 000 caractères)

| ID | Description | Données | Résultat attendu | Type |
|---|---|---|---|---|
| TC-09 | Description 9 caractères | description = 9 caractères | Rejet : longueur minimale 10 | Limite invalide |
| TC-10 | Description 10 caractères | description = 10 caractères | Accepté | Limite valide |
| TC-11 | Description 1 000 caractères | description = 1 000 caractères | Accepté | Limite valide |
| TC-12 | Description 1 001 caractères | description = 1 001 caractères | Rejet : longueur maximale 1 000 | Limite invalide |

## 4. Cycle de vie et règles métier

| ID | Description | Préconditions | Étapes | Résultat attendu | Type |
|---|---|---|---|---|---|
| TC-13 | Statut initial d'une réclamation | — | Créer une réclamation valide | Statut = NOUVELLE | Positif |
| TC-14 | Transition NOUVELLE → EN_COURS | Réclamation au statut NOUVELLE | Affecter à un agent | Statut = EN_COURS | Positif |
| TC-15 | Modification d'une réclamation CLOTUREE | Réclamation au statut CLOTUREE | Tenter de modifier | Rejet : réclamation clôturée non modifiable | Négatif (règle métier) |

## 5. Jeux de données

| Jeu | Contenu |
|---|---|
| J1 — utilisateur valide | email = ahmed3amar08@gmail.com, mot de passe = 123456 |
| J2 — email invalide | email = inexistant@test.com |
| J3 — titres limites | 4, 5, 100, 101 caractères |
| J4 — descriptions limites | 9, 10, 1 000, 1 001 caractères |