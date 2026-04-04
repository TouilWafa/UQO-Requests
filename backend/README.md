# Backend

Ce dossier contient l'API Django du projet UQO-Requests. Elle expose les endpoints utilises par le frontend pour l'authentification, les utilisateurs, les demandes, les commentaires et l'historique.

## Ce qu'on trouve ici

- `config/` : configuration Django
- `apps/users/` : modele utilisateur et endpoints associes
- `apps/authentication/` : inscription, connexion, deconnexion
- `apps/requests/` : logique autour des demandes
- `apps/comments/` : commentaires lies aux demandes
- `apps/history/` : historique des actions
- `apps/tests/` : tests backend regroupes

## Stack backend

- Django
- Django REST Framework
- SimpleJWT
- PostgreSQL

## Prerequis

- Python 3
- PostgreSQL demarre localement
- un fichier [backend/.env] configure

## Installation

Depuis [backend] :

```bash
python -m venv venv
source venv/bin/activate
pip install django djangorestframework django-cors-headers djangorestframework-simplejwt psycopg[binary] python-dotenv
```

## Configuration

Le backend charge automatiquement `backend/.env`.

Exemple :

```env
SECRET_KEY=remplace-par-une-cle-longue-et-secrete
DEBUG=True

DB_ENGINE=django.db.backends.postgresql
DB_NAME=uqorequests
DB_USER=uqorequests
DB_PASSWORD= motdepassefort 
DB_HOST=localhost
DB_PORT=5432
```

Pour les tests Django, l'utilisateur PostgreSQL doit pouvoir creer une base de test :

```sql
ALTER USER uqorequests CREATEDB;
```

## Lancer le backend

```bash
python manage.py migrate
python manage.py runserver
```

API locale : `http://localhost:8000`

## Verification rapide

Ces commandes sont pratiques apres une nouvelle installation ou un changement de configuration :

```bash
python manage.py check
python manage.py showmigrations
```

## Routes principales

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

## Authentification cote API

L'API attend un JWT dans le header :

```text
Authorization: Bearer <token>
```

Le frontend gere le stockage local des tokens et les envoie sur les routes protegees.

## Tests backend

Depuis [backend] :

```bash
./venv/bin/python manage.py test apps.tests
```

La suite de tests est centralisee dans `apps/tests/`.
