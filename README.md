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
Endpoints API (A5.2) : /api/auth/login, /api/requests, /api/requests/:id/status, etc.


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
├── core/                         
│   ├── models.py                 
│   ├── utils.py                
    └── exceptions.py            