# Issue 4 - R2 + A2.2 (requests)

## Endpoint

- `PUT /api/requests/{id}/`
- `DELETE /api/requests/{id}/`

## Regles R2 (modification)

- La demande est modifiable uniquement par son createur (verif `X-USER-ID`).
- La demande est modifiable seulement si `status == SOUMISE`.
- Si la demande est `EN_COURS` ou un statut plus avance, la modification est refusee:
  - HTTP `403`
  - message: `Modification interdite : demande en traitement`

## Regle A2.2 (suppression)

Option retenue: **Option A**

- Suppression autorisee seulement si:
  - proprietaire de la demande (`X-USER-ID`),
  - et `status == SOUMISE`.
- Si autorise, retour HTTP `204 No Content`.
