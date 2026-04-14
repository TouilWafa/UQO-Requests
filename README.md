# UQO-Requests

UQO-Requests est une application de gestion de demandes internes avec une interface React et une API Django REST. On y retrouve l'authentification, la gestion des utilisateurs, la creation de demandes, les commentaires et l'historique associe.

## Stack du projet

- Frontend : React 19 + Vite
- Backend : Django + Django REST Framework
- Authentification : JWT via `Authorization: Bearer <token>`
- Base de donnees : PostgreSQL

## Structure du depot

```text
.
├── backend/
├── frontend/
├── Docs/
├── GUIDE_DECOMPOSITION_TACHES.md
└── README.md
```

## Demarrage rapide

### 1. Backend

Depuis [backend] :

```bash
python -m venv venv
source venv/bin/activate
pip install django djangorestframework django-cors-headers djangorestframework-simplejwt psycopg[binary] python-dotenv
python manage.py migrate
python manage.py runserver
```

Le backend tourne ensuite sur `http://localhost:8000`.

Le projet lit sa configuration PostgreSQL depuis [backend/.env].

### 2. Frontend

Depuis [frontend] :

```bash
npm install
npm run dev
```

Le frontend est accessible sur `http://localhost:5173`.

## Fonctionnalites principales

- inscription, connexion et deconnexion
- consultation du profil utilisateur
- creation et modification de demandes
- changement de statut d'une demande
- ajout et lecture de commentaires
- suivi d'historique sur les actions metier

## Endpoints principaux

### Authentification

- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/logout/`

### Utilisateurs

- `GET /api/users/`
- `GET /api/users/profile/`

### Demandes

- `GET /api/requests/`
- `POST /api/requests/`
- `GET /api/requests/{id}/`
- `PUT /api/requests/{id}/edit/`
- `PATCH /api/requests/{id}/status/`

### Commentaires

- `GET /api/requests/{request_id}/comments/`
- `POST /api/requests/{request_id}/comments/`
## Gestion des erreurs API
Toutes les erreurs retournees par l'API suivent ce format standardise:
{
  "success": false,
  "error": {
    "code": 403,
    "message": "Acces refuse : seul un gestionnaire peut changer le statut.",
    "details": null
  }
}
### Codes HTTP
Code  |   signification  |         message
- 400 : requete invalide | donnees invalides, transition invalide
- 401 : non authentifie  | authentification requise
- 403 : acces interdit   | permissions insuffisantes
- 404 : non trouve       | ressource inexistante
- 500 : erreur serveur   | une erreur est survenue
### Permissions
Action                         | UTILISATEUR |  GESTIONNAIRE
- Voir ses demandes            |     oui     |     oui     
- Voir toutes les demandes     |     non     |     oui     
- Changer statut               |     oui     |     oui     
- Voir la liste d'utilisateurs |     non     |     oui     
### Tests de securite
Les tests automatisent la validation des acces et du format d'erreur

## Tests

### Backend

```bash
cd backend
./venv/bin/python manage.py test apps.tests
```

### Frontend

```bash
cd frontend
npm test -- --run
```