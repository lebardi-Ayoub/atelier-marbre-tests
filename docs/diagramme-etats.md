# Diagramme d'états et transitions — Réclamation

**Semaine 5 — Modélisation du cycle de vie**

## 1. États de la réclamation

| État | Description |
|---|---|
| NOUVELLE | Réclamation créée par un client, pas encore prise en charge |
| EN_COURS | Réclamation affectée à un agent et en cours de traitement |
| RESOLUE | Réclamation résolue par l'agent |
| CLOTUREE | Réclamation fermée définitivement |

## 2. Transitions autorisées

NOUVELLE → EN_COURS → RESOLUE → CLOTUREE

| De | Vers | Acteur autorisé | Condition |
|---|---|---|---|
| NOUVELLE | EN_COURS | Agent / Admin | Affectation à un agent |
| EN_COURS | RESOLUE | Agent | Traitement terminé |
| RESOLUE | CLOTUREE | Client / Admin | Confirmation de résolution |

## 3. Transitions interdites

| De | Vers | Raison |
|---|---|---|
| NOUVELLE | RESOLUE | Saut d'étape |
| NOUVELLE | CLOTUREE | Saut d'étape |
| EN_COURS | NOUVELLE | Retour arrière non autorisé |
| RESOLUE | NOUVELLE | Retour arrière non autorisé |
| CLOTUREE | tout état | État final, aucune transition sortante |

## 4. Règles métier associées

- Une réclamation est créée au statut NOUVELLE.
- Une réclamation CLOTUREE ne peut plus être modifiée par un utilisateur ordinaire.
- Seul un agent ou un administrateur peut faire passer une réclamation à EN_COURS.
- Un client ne peut consulter que ses propres réclamations.

## 5. Scénarios de test des transitions

| ID | Scénario | Transition | Résultat attendu | Type |
|---|---|---|---|---|
| TR-01 | Affecter une réclamation NOUVELLE à un agent | NOUVELLE → EN_COURS | Statut = EN_COURS | Valide |
| TR-02 | Marquer une réclamation EN_COURS comme résolue | EN_COURS → RESOLUE | Statut = RESOLUE | Valide |
| TR-03 | Clôturer une réclamation RESOLUE | RESOLUE → CLOTUREE | Statut = CLOTUREE | Valide |
| TR-04 | Passer NOUVELLE → RESOLUE directement | NOUVELLE → RESOLUE | Rejet | Invalide |
| TR-05 | Passer NOUVELLE → CLOTUREE | NOUVELLE → CLOTUREE | Rejet | Invalide |
| TR-06 | Revenir EN_COURS → NOUVELLE | EN_COURS → NOUVELLE | Rejet | Invalide |
| TR-07 | Modifier une réclamation CLOTUREE | état final | Rejet | Invalide |
| TR-08 | Passer CLOTUREE → EN_COURS | CLOTUREE → EN_COURS | Rejet | Invalide |

## 6. Matrice de transitions

| Source \ Cible | NOUVELLE | EN_COURS | RESOLUE | CLOTUREE |
|---|---|---|---|---|
| NOUVELLE | — | Oui | Non | Non |
| EN_COURS | Non | — | Oui | Non |
| RESOLUE | Non | Non | — | Oui |
| CLOTUREE | Non | Non | Non | — |

## 7. Diagramme

NOUVELLE --affectation--> EN_COURS --resolution--> RESOLUE --cloture--> CLOTUREE