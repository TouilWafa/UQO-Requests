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

Sous Windows PowerShell :

```powershell
python -m venv venv
.\venv\Scripts\Activate.ps1
python -m pip install django djangorestframework django-cors-headers djangorestframework-simplejwt psycopg[binary] python-dotenv coverage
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

Sous Windows PowerShell :

```powershell
.\venv\Scripts\Activate.ps1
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

Commande utilisee pour les tests commentaires :

```powershell
.\venv\Scripts\python.exe manage.py test apps.tests.test_comments_api -v 2
```

Couverture ajoutee pour la fonctionnalite commentaires :

- ajout d'un commentaire
- consultation des commentaires
- verification du bon rattachement a la bonne demande
- refus d'acces pour un utilisateur non autorise
- validation des cas vide, 1000 caracteres et 1001 caracteres
- creation d'une entree d'historique lors de l'ajout

## Details sur les tests commentaires

Les tests ajoutes dans `apps/tests/test_comments_api.py` suivent une logique de type `Arrange / Act / Assert` :

- `Arrange` : creation des utilisateurs et des demandes de test dans `setUp()`
- `Act` : execution des requetes `GET` ou `POST` sur l'endpoint `/api/requests/<id>/comments/`
- `Assert` : verification du code de statut, du contenu repondu et des effets en base

Ces tests servent a proteger les points suivants :

- l'ajout d'un commentaire fonctionne pour un proprietaire legitime
- la consultation fonctionne pour les roles autorises
- les utilisateurs non autorises ne voient pas les commentaires d'une autre demande
- un commentaire est bien rattache a la bonne demande
- les regles de validation cote backend sont respectees
- l'ajout d'un commentaire laisse une trace dans l'historique


