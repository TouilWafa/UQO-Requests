# Backend (Django + DRF)

Ce dossier contient l'API backend du projet UQO-Requests.

## Vue d'ensemble

- Framework : Django + Django REST Framework
- Base de donnees locale : SQLite (`db.sqlite3`)
- Authentification : JWT via header `Authorization: Bearer <token>`
- Applications metier :
  - `apps.authentication`
  - `apps.users`
  - `apps.requests`
  - `apps.comments`
  - `apps.history`

## Installation et demarrage

Depuis `backend/` :

```bash
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

Serveur API : `http://localhost:8000`

## Routes exposees

Configuration principale : `config/urls.py`.

### Administration
- `GET /admin/`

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

## Notes d'authentification

- Le backend valide les JWT transmis dans `Authorization: Bearer <token>`.
- Le frontend gere les tokens et l'etat utilisateur cote client.

## Tests backend

Depuis `backend/` :

```bash
./venv/bin/python manage.py test apps.tests
```

La suite est centralisee dans `apps/tests/`.
