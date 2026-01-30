# A4 : Définition des statuts d’une commande

Le champ **statut** d’une demande permet de suivre son cycle de vie.  
⚠️ **Seul le gestionnaire est autorisé à modifier le statut d’une demande.**

---

## SUBMITTED

Il s’agit du **statut par défaut** d’une commande dès sa création par l’utilisateur.

### Transitions autorisées
- **Utilisateur** :  
  Tant que le statut de la demande est **SUBMITTED**, l’utilisateur peut modifier sa demande à tout moment.
- **Gestionnaire** :  
  A accès à la demande et peut en modifier le statut.

### Transitions interdites
- **Gestionnaire** :  
  Ne peut pas modifier le contenu de la demande.  
  *(Cette règle s’applique à tous les statuts : le gestionnaire ne peut modifier que le champ statut, ajouter des commentaire ou cloturer la demande)*

---

## IN_PROGRESS

Lorsqu’un gestionnaire commence l’évaluation d’une demande soumise, celle-ci passe automatiquement au statut **IN_PROGRESS**(le gestionnaire clique sur le boutton **traiter** ).

### Transitions autorisées
- **Utilisateur** :  
  Peut consulter sa demande, son historique ainsi que les commentaires associés.
- **Gestionnaire** :  
  - Consulter la demande  
  - Ajouter des commentaires de traitement  
  - Clôturer la demande en modifiant son statut

### Transitions interdites
- **Gestionnaire** :  
  Ne peut pas modifier le contenu de la demande.
- **Utilisateur** :  
  N’a pas le droit de modifier sa demande.

---

## APPROVED / CANCELED

Après le traitement de la demande, le gestionnaire modifie son statut :
- **APPROVED** si la demande est acceptée
- **CANCELED** si la demande est refusée  

Ces statuts représentent **l’état final** d’une demande.

### Transitions autorisées
- **Utilisateur** :  
  Peut consulter sa demande, son historique ainsi que les commentaires associés.
- **Gestionnaire** :  
  Peut consulter la demande, son historique et les commentaires associés.

### Transitions interdites
- **Gestionnaire** :  
  Ne peut pas modifier le contenu de la demande.
- **Utilisateur** :  
  N’a pas le droit de modifier sa demande.

---

## Diagramme d’états et de transitions

Dans ce qui suit, une représentation sous forme de **diagramme d’états et de transitions** est proposée afin d’illustrer plus clairement le cycle de vie d’une demande.

![Diagramme des statuts d’une demande](DiagrammeEtatTransition.png)

