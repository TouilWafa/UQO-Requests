# A4 

# Définition des statuts d’une demande

Le champ **statut** d’une demande permet de suivre son cycle de vie tout au long de son traitement.  
⚠️ **Seul le gestionnaire est autorisé à modifier le statut d’une demande.**

---

## Brouillon (DRAFT)

Il s’agit d’une demande qu’un utilisateur a commencée à créer mais qui n’a pas encore été finalisée ni soumise.

### Transitions autorisées
- **Utilisateur** :
  - Modifier le contenu de la demande à tout moment
  - Soumettre la demande
- **Gestionnaire** :
  - Aucun accès à la demande à ce stade

---

## Soumise (SUBMITTED)

Il s’agit du **statut par défaut** d’une demande après sa soumission par l’utilisateur.

### Transitions autorisées
- **Utilisateur** :
  - Modifier le contenu de la demande tant que son statut est **SUBMITTED**
- **Gestionnaire** :
  - Consulter la demande
  - Modifier le statut de la demande

### Transitions interdites
- **Gestionnaire** :
  - Modifier le contenu de la demande  
  *(Cette règle s’applique à tous les statuts : le gestionnaire ne peut modifier que le champ **statut**, ajouter des commentaires ou clôturer la demande.)*

---

## En traitement (IN_PROGRESS)

Lorsqu’un gestionnaire commence l’évaluation d’une demande soumise, celle-ci passe automatiquement au statut **IN_PROGRESS** suite à l’action du gestionnaire (clic sur le bouton **Traiter**).

### Transitions autorisées
- **Utilisateur** :
  - Consulter la demande
  - Consulter l’historique et les commentaires
- **Gestionnaire** :
  - Consulter la demande
  - Ajouter des commentaires de traitement
  - Modifier le statut de la demande

---

## En attente de documents (WAITING_FOR_DOCUMENTS)

Lorsqu’un gestionnaire estime que des documents supplémentaires sont nécessaires pour poursuivre le traitement, il modifie le statut de la demande en **WAITING_FOR_DOCUMENTS** et envoie une notification à l’utilisateur précisant les documents requis.

### Transitions autorisées
- **Utilisateur** :
  - Ajouter et téléverser les documents demandés
- **Gestionnaire** :
  - Consulter la demande
  - Ajouter des commentaires
  - Valider les documents ajoutés
  - Modifier le statut de la demande

### Transitions interdites
- **Utilisateur** :
  - Modifier le contenu de la demande
- **Gestionnaire** :
  - Modifier le contenu de la demande

---

## Approuvée (APPROVED) / Refusée (REJECTED)

À l’issue du traitement, le gestionnaire modifie le statut de la demande :
- **APPROVED** si la demande est acceptée
- **REJECTED** si la demande est refusée

Ces statuts représentent **l’état final** d’une demande.

### Transitions autorisées
- **Utilisateur** :
  - Consulter la demande, son historique et les commentaires
- **Gestionnaire** :
  - Consulter la demande, son historique et les commentaires

### Transitions interdites
- **Utilisateur** :
  - Modifier la demande
- **Gestionnaire** :
  - Modifier le contenu de la demande

---

## Diagramme d’états et de transitions

Une représentation sous forme de **diagramme d’états et de transitions** permet d’illustrer le cycle de vie complet d’une demande.

![Diagramme des statuts d’une demande](Lediagrammedetattransition.png)

# Détails d’une demande – Logique fonctionnelle

## Côté utilisateur

Permettre à l’utilisateur de consulter les détails d’une demande qu’il a créée.  
Pour chaque demande, l’écran de détails doit afficher les informations suivantes :

- Afficher l’**identifiant unique** de la demande (ID).
- Afficher le **titre** de la demande.
- Afficher le **statut actuel** de la demande.
- Afficher la **description** de la demande.
- Afficher la **date de création** de la demande.
- Afficher la **date de dernière mise à jour** de la demande.
- Afficher la liste des **documents joints** à la demande.
- Afficher la liste des **commentaires associés** à la demande.
- Afficher l’**historique de la demande**.

### Historique de la demande (côté métier)

L’historique de la demande doit permettre de tracer l’évolution de celle-ci dans le temps.

- Enregistrer chaque **événement métier important** lié à la demande, par exemple :
  - création de la demande ;
  - changement de statut (ex. : *Brouillon → Soumise*, *Soumise → En validation*, etc.) ;
  - modification d’un champ important (date d’échéance, type, etc.) ;
  - ajout de document ;
  - ajout de commentaire.
- Pour chaque événement, enregistrer au minimum :
  - la **date et l’heure** de l’action ;
  - l’**acteur** (utilisateur ou gestionnaire) à l’origine de l’action ;
  - le **type d’action** (création, changement de statut, modification, ajout de document, etc.) ;
  - les **valeurs avant/après** lorsque c’est pertinent (ex. ancien statut, nouveau statut).

Sur le plan technique/métier :

- Stocker l’historique dans une entité séparée, par exemple `HistoriqueDemande`, liée à l’entité `Demande`.
- À chaque fois qu’une action modifie l’état de la demande :
  - mettre à jour l’état courant de la demande dans `Demande` ;
  - ajouter une nouvelle entrée dans `HistoriqueDemande` avec les informations de l’événement.
- Sur l’écran « Détails d’une demande », afficher cet historique sous forme de liste ou de frise chronologique pour permettre à l’utilisateur de comprendre l’évolution de sa demande dans le temps.

---

## Côté gestionnaire

Permettre au gestionnaire de consulter les mêmes informations qu’un utilisateur, avec un champ supplémentaire.

L’écran de détails pour le gestionnaire doit :

- Afficher l’ensemble des informations disponibles côté utilisateur (ID, titre, statut, description, dates, documents, commentaires, historique).
- Afficher en plus le **demandeur** (créateur de la demande), par exemple :
  - le nom/prénom du demandeur ;
  - éventuellement son identifiant ou son matricule, selon les besoins du système.

- Permettre d’effectuer des actions métier (changement de statut, ajout de commentaire, etc.), qui devront automatiquement :
  - mettre à jour l’entité `Demande` ;
  - ajouter une ligne correspondante dans `HistoriqueDemande`.

  Je présente la dessous une ebauche de la base de donnée : 
  
