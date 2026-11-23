# Bilan de campagne et décision de livraison — Atelier Marbre

## 1. Couverture

| Niveau | Nombre | Statut |
|---|---|---|
| Cas de test documentés | 15 | ✅ |
| Tests unitaires | 16 | ✅ |
| Tests d'intégration | 3 | ✅ |
| Tests API REST | 5 | ✅ |
| Parcours interface automatisé | 1 | ✅ |
| Test de charge léger | 1 | ✅ |
| Vérifications sécurité/accessibilité | 7 | ✅ |

## 2. Résultats

- 16 tests unitaires passent (règles métier).
- 3 tests d'intégration passent (CRUD + contraintes SQLite).
- 5 requêtes API documentées (Postman).
- 1 parcours Playwright automatisé et stable.
- 1 script k6 (10 VU, 30s).
- 7 anomalies dont 2 critiques.

## 3. Risques résiduels

| Risque | Niveau | Justification |
|---|---|---|
| Règles métier (titre, clôture) | Élevé | 2 anomalies critiques |
| Sécurité sessions/messages | Moyen | 2 anomalies majeures |
| Accessibilité | Faible | 2 mineures |

## 4. Décision : Validation conditionnelle

**Justification :**
- Parcours critique fonctionnel et automatisé.
- Couverture complète : unitaire + intégration + API + interface + charge.
- MAIS 2 anomalies critiques violent les règles métier → inacceptable sans condition.

**Conditions de livraison :**
1. Corriger ANO-01 (titre 5–100 car.) et ANO-02 (CLOTUREE non modifiable).
2. Corriger ANO-03 et ANO-04 (sécurité).
3. Réexécuter les 15 cas de test après correction.

## 5. Limites

- Environnement local, non représentatif de la production.
- Charge limitée à 10 VU / 30s.
- Anomalies identifiées par analyse, non par exécution exhaustive.

## 6. Recommandations

1. Automatiser les 7 anomalies dans la suite de régression.
2. Étendre la couverture API (endpoints restants).
3. Refactoriser la gestion des sessions.