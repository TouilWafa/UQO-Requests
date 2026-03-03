# Backend (Django + DRF)

Ce dossier contient l’API backend du projet (Django REST Framework).

## Vue d’ensemble
- Framework: Django 6 + Django REST Framework
- Base de données: SQLite (`db.sqlite3`)
- Modèle utilisateur personnalisé: `users.User` (authentification par email)
- Apps métiers:
  - `apps.users`
  - `apps.requests`
  - `apps.comments`
  - `apps.history`

## Démarrage rapide

Depuis le dossier `backend/`:

```bash
python -m venv venv
source venv/bin/activate
pip install django djangorestframework django-cors-headers
python manage.py migrate
python manage.py runserver
```

API disponible sur: `http://127.0.0.1:8000`

## Routes exposées

Configuration principale dans `config/urls.py`.

### Admin
- `GET /admin/`

### Auth / utilisateurs
- `POST /api/register/`

### Demandes (`requests`)
- `GET /api/requests/` — liste des demandes
- `POST /api/requests/` — création d’une demande
- `GET /api/requests/<id>/` — détail d’une demande
- `PUT /api/requests/<id>/edit/` — modification (`title`, `description`, `type`)
- `PATCH /api/requests/<id>/status/` — changement de statut (gestionnaire uniquement)

## Authentification actuelle (temporaire)

Le backend utilise un mécanisme temporaire basé sur les headers (ou query params).

- `X-USER-ID` (ou `user_id`)
- `X-ROLE` (ou `role`)

Valeurs de rôle attendues par le code:
- `UTILISATEUR`
- `GESTIONNAIRE`

Comportement principal:
- `GET /api/requests/`
  - `GESTIONNAIRE`: voit toutes les demandes sauf `BROUILLON`
  - `UTILISATEUR`: voit uniquement ses demandes (filtre `owner_id = X-USER-ID`)

## Endpoints détaillés

### 1) Inscription

`POST /api/register/`

Body attendu:

```json
{
  "full_name": "Alice Martin",
  "email": "alice@example.com",
  "password": "MotDePasseFort123",
  "password_confirm": "MotDePasseFort123"
}
```

Règles appliquées:
- email unique
- confirmation de mot de passe obligatoire
- validation mot de passe Django (`AUTH_PASSWORD_VALIDATORS`)
- rôle forcé à `UTILISATEUR`
- `is_staff = false` et `is_superuser = false`
- `matricule` auto-généré côté backend

Réponse succès:
- `201 Created`

### 2) Création d’une demande

`POST /api/requests/`

Headers recommandés:
- `X-USER-ID: <id>`

Body attendu:

```json
{
  "title": "Demande de nouvel écran",
  "description": "Mon écran actuel est défectueux",
  "type": "MATERIEL"
}
```

Règles:
- `title` non vide, minimum 3 caractères
- `description` non vide
- `type` dans: `MATERIEL`, `REMBOURSEMENT`, `LOGICIEL`, `AUTRE`
- `owner` est défini depuis `X-USER-ID`

Réponse succès:
- `201 Created`

### 3) Changement de statut

`PATCH /api/requests/<id>/status/`

Pré-requis:
- `X-ROLE: GESTIONNAIRE`
- `X-USER-ID: <id>`

Body attendu:

```json
{
  "status": "EN_COURS",
  "comment": "Prise en charge"
}
```

Transitions autorisées:
- `BROUILLON -> SOUMISE | ANNULEE`
- `SOUMISE -> EN_COURS | ANNULEE`
- `EN_COURS -> APPROUVEE | REJETEE | ANNULEE`
- `APPROUVEE`, `REJETEE`, `ANNULEE` -> aucune transition

Effets:
- crée une entrée `Historique`
- crée un `Commentaire` si `comment` est fourni

## Modèles métier

### `users.User`
- Champs clés: `email` (unique), `matricule` (unique), `role`, `statut_compte`
- Authentification par email (`USERNAME_FIELD = "email"`)

### `requests.Request`
- Champs clés: `title`, `description`, `type`, `status`, `owner`
- Statuts: `BROUILLON`, `SOUMISE`, `EN_COURS`, `APPROUVEE`, `REJETEE`, `ANNULEE`

### `history.Historique`
- Trace les transitions de statut (`ancien_statut`, `nouveau_statut`, `commentaire`, `user`, `demande`)

### `comments.Commentaire`
- Stocke les commentaires associés aux demandes (`contenu`, `user`, `demande`)

## CORS

`django-cors-headers` est activé avec:
- `CORS_ALLOW_ALL_ORIGINS = True`
- Headers custom autorisés: `x-user-id`, `x-role`

## Limitations connues
- Pas de JWT/session pour le moment (mécanisme temporaire via headers/query params)
- Pas de routes directes pour `comments` et `history` (consommés via le détail d’une demande)
- `MIDDLEWARE` contient `CorsMiddleware` en double dans `config/settings.py`

## Arborescence utile

```text
backend/
├── config/
│   ├── settings.py
│   └── urls.py
├── apps/
│   ├── users/
│   ├── requests/
│   ├── comments/
│   └── history/
├── manage.py
└── README.md
```

---
Dernière mise à jour: 03 mars 2026
