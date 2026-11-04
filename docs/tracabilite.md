# Matrice de Traçabilité

| ID Exigence | Description de l'exigence | Risque lié | Cas de test prévus | Statut |
| :--- | :--- | :--- | :--- | :--- |
| **EX01** | L'utilisateur doit pouvoir se connecter avec un email et mot de passe valides. | R3 (Accès non autorisé) | CT01, CT02, CT03 | À faire |
| **EX02** | Un client ne peut voir que ses propres commandes. | R3 (Fuite de données) | CT04, CT05 | À faire |
| **EX03** | Un atelier avec un abonnement expiré ne peut pas créer de commande. | R2 (Contournement abonnement) | CT06, CT07 | À faire |
| **EX04** | Le système doit calculer la surface correctement (Longueur x Largeur). | R5 (Erreur de calcul) | CT08, CT09 | À faire |
| **EX05** | La création d'une commande décrémente la surface disponible du stock. | R5 (Incohérence stock) | CT10, CT11 | À faire |
| **EX06** | Le système refuse les dimensions négatives ou nulles. | R1 (Données invalides) | CT12, CT13 | À faire |