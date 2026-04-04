# UQO-Requests

Application de gestion des demandes internes de l'UQO (materiel, logiciel, remboursement, autre) avec architecture frontend/backend.

## Architecture actuelle

- Frontend : React 19 + Vite (JavaScript)
- Backend : Django + Django REST Framework
- Authentification : JWT via header Authorization (Bearer)
- Base de donnees par defaut : SQLite (`backend/db.sqlite3`)

## Structure du projet

```text
.
├── backend/
├── frontend/
├── Docs/
├── GUIDE_DECOMPOSITION_TACHES.md
└── README.md
```

## Demarrage rapide

### Backend

Depuis le dossier `backend/` :

```bash
python -m venv venv
source venv/bin/activate
pip install django djangorestframework django-cors-headers djangorestframework-simplejwt psycopg[binary]
python manage.py migrate
python manage.py runserver
```

API disponible sur `http://localhost:8000`.

### Frontend

Depuis le dossier `frontend/` :

```bash
npm install
npm run dev
```

Application disponible sur `http://localhost:5173`.

## Endpoints principaux

### Auth
- `POST /api/auth/register/`
- `POST /api/auth/login/`
- `POST /api/auth/logout/`

### Users
- `GET /api/users/`
- `GET /api/users/profile/`

### Requests
- `GET /api/requests/`
- `POST /api/requests/`
- `GET /api/requests/{id}/`
- `PUT /api/requests/{id}/edit/`
- `PATCH /api/requests/{id}/status/`

### Comments
- `GET /api/requests/{request_id}/comments/`
- `POST /api/requests/{request_id}/comments/`

## Tests

- Backend :
  - `cd backend`
  - `./venv/bin/python manage.py test apps.tests`
- Frontend :
  - `cd frontend`
  - `npm test -- --run`

## Documentation locale

- Vue backend detaillee : `backend/README.md`
- Vue frontend detaillee : `frontend/README.md`
- Guide tests frontend : `frontend/tests/README.md`

## Migration vers PostgreSQL

Voici une procedure de migration propre du backend Django vers PostgreSQL.

### 1. Installer PostgreSQL

- Installer PostgreSQL sur la machine ou utiliser un service gere.
- Creer un utilisateur et une base dediee au projet.

Exemple en local :

```sql
CREATE USER uqorequests WITH PASSWORD 'motdepassefort';
CREATE DATABASE uqorequests OWNER uqorequests;
GRANT ALL PRIVILEGES ON DATABASE uqorequests TO uqorequests;
```

### 2. Installer le pilote Python

Depuis `backend/` :

```bash
source venv/bin/activate
pip install psycopg[binary]
```

### 3. Configurer les variables d'environnement

Ajouter les donnees PostgreSQL dans l'environnement du projet :

```bash
export DB_ENGINE=django.db.backends.postgresql
export DB_NAME=uqorequests
export DB_USER=uqorequests
export DB_PASSWORD=motdepassefort
export DB_HOST=localhost
export DB_PORT=5432
```

### 4. Adapter `backend/config/settings.py`

Remplacer la configuration SQLite par une configuration PostgreSQL pilotée par les variables d'environnement.

Exemple :

```python
import os

DATABASES = {
  'default': {
    'ENGINE': os.getenv('DB_ENGINE', 'django.db.backends.sqlite3'),
    'NAME': os.getenv('DB_NAME', BASE_DIR / 'db.sqlite3'),
    'USER': os.getenv('DB_USER', ''),
    'PASSWORD': os.getenv('DB_PASSWORD', ''),
    'HOST': os.getenv('DB_HOST', ''),
    'PORT': os.getenv('DB_PORT', ''),
  }
}
```

Si tu gardes SQLite en local et PostgreSQL en production, tu peux faire une condition sur `DB_ENGINE` pour ne renseigner `USER`, `PASSWORD`, `HOST` et `PORT` que quand PostgreSQL est actif.

### 5. Generer ou reutiliser les migrations

Les migrations Django restent valides. Si le schema a deja ete cree sur SQLite, conserve les fichiers de migration existants et applique-les sur PostgreSQL.

### 6. Migrer les donnees existantes

Si tu as deja des donnees dans SQLite, exporte-les avant de basculer :

```bash
python manage.py dumpdata --natural-foreign --natural-primary > backup.json
```

Puis charge-les dans PostgreSQL :

```bash
python manage.py migrate
python manage.py loaddata backup.json
```

### 7. Valider la connexion

- Lancer `python manage.py check`
- Lancer `python manage.py migrate`
- Lancer `./venv/bin/python manage.py test apps.tests`

### 8. Nettoyer les references a SQLite si besoin

- Retirer `db.sqlite3` des documents d'installation si PostgreSQL devient la base standard.
- Mettre a jour les exemples de configuration et les variables d'environnement.
- Verifier que le `.gitignore` ignore toujours les fichiers de base locale si SQLite reste disponible en developpement.

### 9. Controle final

- Tester le login, la creation de demande et les commentaires.
- Verifier que le frontend pointe toujours vers `http://localhost:8000` ou `VITE_API_BASE_URL`.
- Confirmer que les tests backend passent apres la migration.
