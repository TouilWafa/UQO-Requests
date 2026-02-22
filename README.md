# inf1743-projet-integrateur-template
UQO-Requests
1. Description du problème et contexte
L'application UQO-Requests répond au besoin de centralisation des demandes internes de l'UQO (matériel, logiciel, accès). Elle vise à remplacer les processus informels par un suivi structuré et transparent.

2. Architecture Globale (A5)

L'application suit une architecture client-serveur moderne :
Frontend (React) : Interface utilisateur dynamique et réactive.
Backend (Python/Django) : API REST gérant la logique d'affaires et la sécurité.
Base de données (PostgreSQL) : Persistance des données (Utilisateurs, Demandes, Commentaires).

2.1 Séparation Front/Back (A5.1)

Frontend : Gère l'affichage, la navigation (React Router) et l'état de l'interface.
Backend : Gère l'authentification (Passport.js), les permissions et les opérations CRUD via Drizzle ORM.

2.2 Endpoints API (A5.2)

Authentification
- POST /api/auth/login - Connexion utilisateur

Demandes (Requests)
- GET /api/requests/
  
  Description: Liste toutes les demandes (filtrées selon le rôle)
  
  Headers temporaires: X-ROLE: USER | MANAGER, X-USER-ID: <id>
  
  Réponse 200: Liste des demandes

- POST /api/requests/create/
  
  Description: Crée une nouvelle demande
  
  Headers: X-USER-ID: <id>,

  Content-Type: application/json

  Body:
    {
    "title": "Titre",
    "description": "Description",
    "type": "MATERIEL"
    }

- Validation R1:
  
  title: obligatoire, non vide, min 3 caractères
  
  description: obligatoire, non vide
  
  type: doit être parmi MATERIEL, REMBOURSEMENT, LOGICIEL, AUTRE
  
  Réponse 201: Demande créée

- PUT /api/requests/{id}/
  
  Description: Met à jour une demande existante
  
  Headers: Content-Type: application/json

  Body (champs optionnels):
    {
    "title": "Nouveau titre",
    "description": "Nouvelle description",
    "type": "LOGICIEL"
    }
  
  Réponse 200: Demande mise à jour
  Réponse 400: Erreur de validation
  Réponse 404: Demande non trouvée

Statuts

- PATCH /api/requests/{id}/status - Changer le statut (gestionnaire)
  
- GET /api/requests/{id}/status-history - Historique des statuts 


3. Parcours Utilisateur et Accès (A1, A2)

Inscription + Connexion (A1.1) : Parcours de l'accueil vers les formulaires dédiés.
Restrictions (A1.2, A2) : Les routes sensibles sont protégées. Un utilisateur non authentifié est redirigé vers la page de connexion.

4. Rôles et Permissions (A3)

Utilisateur (A3.1) :
Créer des demandes.
Consulter et modifier ses propres demandes (sous conditions).
Gestionnaire (A3.2) :
Consulter l'ensemble des demandes du système.
Changer les statuts et ajouter des commentaires de traitement.

5. Gestion des Demandes (A4, U3, U4, U5)

5.1 Statuts et Transitions (A4)

SUBMITTED : État initial, modifiable par le créateur.
IN_PROGRESS : Pris en charge par un gestionnaire, modification utilisateur bloquée.
CLOSED : Demande finalisée.

5.2 Interfaces (Section U)

Inscription (U1.1, U1.2) : Formulaire avec validation client et gestion d'erreurs (Toast).
Connexion (U2) : Interface d'authentification avec messages de retour.
Tableau de Bord (U3.1, U3.2) : Liste filtrée selon le rôle avec indicateurs de statut colorés.
Création (U5.1, U5.2) : Formulaire avec champs obligatoires (Titre, Description, Type).
Détails (U4) : Vue complète incluant l'historique et les commentaires.

6. Répartition des Composants (U)

src/components/InscriptionForm.jsx : Gestion de l'inscription.
src/components/Dashboard.jsx : Affichage de la liste des demandes.
src/components/CreateRequest.jsx : Formulaire de création.

## Structure du projet
```
├── backend
├── Docs
├── frontend
├── GUIDE_DECOMPOSITION_TACHES.md
└── README.md

frontend/src/
├── api
├── App.css
├── App.tsx
├── assets
│   └── react.svg
├── components
│   ├── common
│   ├── features
│   └── layout
├── contexts
├── hooks
├── index.css
├── main.tsx
├── pages
│   ├── auth
│   ├── dashboard
│   │   ├── Dashboard.css
│   │   └── DashboardPage.jsx
│   └── requests
│       └── RequestDetailPage.jsx
├── routes
├── services
│   └── mockData.js
├── types
└── utils

backend/ # A partir de la semaine 4
├── manage.py
├── venv/
├── requirements.txt
├── .env.example
├── .gitignore
├── config/                     
│   ├── __init__.py
│   ├── settings.py            
│   ├── urls.py                  
│   ├── wsgi.py
│   └── asgi.py
├── apps/                         
│   ├── users/                    
│   │   ├── models.py             
│   │   ├── views.py             
│   │   ├── serializers.py        
│   │   ├── urls.py              
│   │   ├── permissions.py       
│   │   └── migrations/
│   ├── requests/                 
│   │   ├── models.py            
│   │   ├── views.py
│   │   ├── serializers.py
│   │   ├── urls.py
│   │   ├── filters.py             
│   │   └── migrations/
│   └── comments/                 
│       ├── models.py
│       ├── views.py
│       ├── serializers.py
│       ├── urls.py
│       └── migrations/

```      

Pour le livrable 1, nous avons choisi de simuler le fonctionnement de l’application à l’aide de fichiers JavaScript contenant des données fictives. L’objectif est de pouvoir démontrer l’expérience utilisateur et la logique de l’application, sans encore utiliser une base de données.

## Connexion des utilisateurs
Un fichier mockUsers.js a été créé afin de simuler des utilisateurs pouvant se connecter à l’application. Chaque utilisateur possède un courriel, un mot de passe, un nom et un rôle (demandeur ou gestionnaire).

Voici quelques exemples d’utilisateurs simulés :
{
  email: "sophie.gestionnaire@exemple.ca",
  nom: "Sophie",
  motDePasse: "Abcde/5678",
  role: "gestionnaire"
},
{
  email: "alex.demandeur@exemple.ca",
  nom: "Alex",
  motDePasse: "Abcde/9999",
  role: "demandeur"
}


Pour simuler une connexion, il suffit d’entrer le courriel et le mot de passe d’un des utilisateurs présents dans le fichier. Une fois connecté, l’utilisateur est redirigé vers le tableau de bord.

D’autres utilisateurs fictifs sont également définis dans le fichier afin de tester différents cas.

## Simulation des demandes

Des demandes ont aussi été simulées (mockData). 
L’interface affichée dépend du rôle de l’utilisateur, un demandeur a accès uniquement à ses propres demandes et peut créer des nouvelles demandes ; un gestionnaire peut voir l’ensemble des demandes.
Cette approche nous permet de démontrer clairement le fonctionnement général de l’application et la gestion des rôles, tout en restant cohérents avec les objectifs du livrable.
