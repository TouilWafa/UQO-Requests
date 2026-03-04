# Backend (Django + DRF)

Ce dossier contient l'API backend du projet (Django REST Framework).

## Vue d'ensemble

- **Framework**: Django 6 + Django REST Framework
- **Authentification**: JWT via HttpOnly cookies
- **Permissions**: À implémenter par S3 (En attente)
- **Base de données**: SQLite (`db.sqlite3`)
- **Modèle utilisateur**: `users.User` (authentification par email)
- **Apps métiers**:
  - `apps.users` - Gestion des utilisateurs
  - `apps.authentication` - Auth endpoints (register/login/logout)
  - `apps.requests` - Endpoints de demandes
  - `apps.comments` - Commentaires sur demandes
  - `apps.history` - Historique des changements

## Démarrage rapide

Depuis le dossier `backend/`:

```bash
python -m venv venv
source venv/bin/activate
pip install django djangorestframework django-cors-headers djangorestframework-simplejwt
python manage.py migrate
python manage.py runserver
```

API disponible sur: `http://localhost:8000`

---

## Routes exposées

Configuration principale dans `config/urls.py`.

### Admin Django
- `GET /admin/`

### Authentification
- `POST /api/auth/register/` — Créer un compte
- `POST /api/auth/login/` — Se connecter (définit cookies HttpOnly)
- `POST /api/auth/logout/` — Se déconnecter (efface cookies)

### Demandes (Requests)
- `GET /api/requests/` — Lister les demandes (authentifié, S3 ajoutera filtrage par rôle)
- `POST /api/requests/` — Créer une demande (authentifié)
- `GET /api/requests/{id}/` — Détail d'une demande (authentifié, S3 ajoutera permission ownership)
- `PUT /api/requests/{id}/edit/` — Modifier demande (authentifié, S3 ajoutera règles d'édition)
- `PATCH /api/requests/{id}/status/` — Changer statut (authentifié, S3: GESTIONNAIRE only)

---

## Authentification (S2 - JWT HttpOnly Cookies)

### Flux d'authentification

1. **Registration**: `POST /api/auth/register/`
   ```json
   {
     "full_name": "Alice Martin",
     "email": "alice@example.com",
     "password": "SecurePass123!",
     "password_confirm": "SecurePass123!"
   }
   ```
   - Réponse: `201 Created` + message succès
   - Règles: email unique, validation mot de passe Django, matricule auto-généré

2. **Login**: `POST /api/auth/login/`
   ```json
   {
     "email": "alice@example.com",
     "password": "SecurePass123!"
   }
   ```
   - Réponse: `200 OK` + user info
   - **Cookies HttpOnly générés**:
     - `access`: JWT token (15 minutes)
     - `refresh`: JWT token (7 jours)
   - Réponse JSON:
     ```json
     {
       "user": {
         "id": 1,
         "email": "alice@example.com",
         "first_name": "Alice",
         "last_name": "Martin",
         "role": "UTILISATEUR"
       }
     }
     ```

3. **Logout**: `POST /api/auth/logout/`
   - Réponse: `200 OK`
   - Efface les cookies `access` et `refresh` côté serveur

### Cookies HttpOnly

Les tokens sont **automatiquement** envoyés dans les cookies:
- `HttpOnly=True` (protection XSS)
- `SameSite=Lax`
- `Secure=False` (dev local, à passer à `True` en production)

Le frontend envoie les cookies avec `credentials: "include"` sur tous les appels `/api/requests/*`.

### Classe d'authentification personnalisée

`config/authentication.py` : `CookieJWTAuthentication`
- Cherche d'abord le token JWT dans le cookie `access`
- Fallback sur le header `Authorization: Bearer <token>` (optionnel)
- Valide et retourne l'utilisateur authentifié

---

##  Endpoints détaillés

### Inscription

`POST /api/auth/register/`

**Body attendu**:
```json
{
  "full_name": "Alice Martin",
  "email": "alice@example.com",
  "password": "MotDePasseFort123",
  "password_confirm": "MotDePasseFort123"
}
```

**Règles appliquées**:
- Email unique
- Confirmation de mot de passe obligatoire
- Validation mot de passe Django (`AUTH_PASSWORD_VALIDATORS`)
- Rôle forcé à `UTILISATEUR` (pas d'inscription GESTIONNAIRE)
- `is_staff = false` et `is_superuser = false`
- `matricule` auto-généré (format: `MAT-<UUID>`)

**Réponses**:
- `201 Created`: Inscription réussie
- `400 Bad Request`: Validation échouée

---

### Création d'une demande

`POST /api/requests/`

**Headers requis**:
- `Authorization: Bearer <token>` (optionnel, cookies HttpOnly suffisent)

**Body attendu**:
```json
{
  "title": "Demande de nouvel écran",
  "description": "Mon écran actuel est défectueux",
  "type": "MATERIEL"
}
```

**Règles**:
- `title` non vide, min 3 caractères
- `description` non vide
- `type` dans: `MATERIEL`, `REMBOURSEMENT`, `LOGICIEL`, `AUTRE`
- `owner` = utilisateur authentifié
- Statut initial: `SOUMISE`

**Réponses**:
- `201 Created`: Demande créée
- `400 Bad Request`: Validation échouée
- `401 Unauthorized`: Non authentifié

---

### Changement de statut

`PATCH /api/requests/{id}/status/`

**Pré-requis (S3 - à implémenter)**:
- Utilisateur doit avoir le rôle `GESTIONNAIRE`
- Sinon: `403 Forbidden`

**Body attendu**:
```json
{
  "status": "EN_COURS",
  "comment": "Prise en charge du dossier"
}
```

**Transitions autorisées**:
- `BROUILLON` → `SOUMISE` | `ANNULEA`
- `SOUMISE` → `EN_COURS` | `ANNULEA`
- `EN_COURS` → `APPROUVEE` | `REJETEE` | `ANNULEA`
- `APPROUVEE`, `REJETEE`, `ANNULEA` → aucune transition

**Effets**:
- Change le statut de la demande
- Crée une entrée `Historique` (trace du changement)
- Crée un `Commentaire` si le champ `comment` est fourni

**Réponses**:
- `200 OK`: Changement effectué
- `400 Bad Request`: Transition invalide / validation échouée
- `401 Unauthorized`: Non authentifié
- `403 Forbidden`: Rôle insuffisant (S3)
- `404 Not Found`: Demande inexistante

---

## Modèles métier

### `users.User`
- **Champs clés**:
  - `email` (unique, USERNAME_FIELD)
  - `matricule` (unique, auto-généré)
  - `first_name`, `last_name`
  - `role`: UTILISATEUR | GESTIONNAIRE | ADMIN
  - `statut_compte`: ACTIF | INACTIF | SUSPENDU
- **Authentification par email** (pris en charge par `CookieJWTAuthentication`)

### `requests.Request`
- **Champs clés**:
  - `title`, `description`
  - `type`: MATERIEL | REMBOURSEMENT | LOGICIEL | AUTRE
  - `status`: BROUILLON | SOUMISE | EN_COURS | APPROUVEE | REJETEE | ANNULEA
  - `owner`: ForeignKey vers User
  - `created_at`, `updated_at`
- **Relations**: Historique, Commentaires

### `history.Historique`
- Trace les transitions de statut
- Champs: `ancien_statut`, `nouveau_statut`, `commentaire`, `user`, `demande`, `date_changement`

### `comments.Commentaire`
- Stocke les commentaires sur demandes
- Champs: `contenu`, `user`, `demande`, `date_de_creation`

---

## CORS & configuration frontend

`django-cors-headers` est activé avec:
- `CORS_ALLOW_ALL_ORIGINS = False`
- `CORS_ALLOWED_ORIGINS` configuré pour localhost (ports 5173, 5174, 5175)
- `CORS_ALLOW_CREDENTIALS = True` (nécessaire pour les cookies HttpOnly)
- Headers custom autorisés: `x-user-id`, `x-role` (legacy, optionnel)

Le frontend appelle: `http://localhost:8000/api/*` avec `credentials: "include"`.

---

## État des scopes

### Authentification JWT HttpOnly (Complété)
- Endpoints `register`, `login`, `logout`
- Classe `CookieJWTAuthentication`
- Protection `IsAuthenticated` sur `/api/requests/*`
- Frontend envoie cookies avec `credentials: "include"`

---

## Limitations actuelles & notes

1. **Permissions S3 non implémentées**:
   - Les vues `requests` ne filtrent pas encore par rôle/propriété
   - Tous les utilisateurs authentifiés peuvent voir/modifier toutes les demandes
   - À ajouter par S3 via custom permission classes

2. **Endpoints anciens encore présents**:
   - `RequestListOnlyView`, `RequestCreateView` en haut de `views.py`
   - Utilisent headers legacy `X-USER-ID` / `X-ROLE`
   - À vérifier si utilisés avant suppression

3. **Routes `comments` et `history` non exposées**:
   - Accessible uniquement via le détail d'une demande
   - Pas d'endpoints directs CRUD

4. **Duplicate middleware en settings**:
   - `CorsMiddleware` apparaît deux fois dans `MIDDLEWARE` (à nettoyer)

---

## Arborescence

```
backend/
├── config/
│   ├── settings.py          (Config Django, DRF, JWT, CORS)
│   ├── authentication.py    (CookieJWTAuthentication)
│   ├── urls.py              (Routes principales)
│   ├── asgi.py
│   └── wsgi.py
├── apps/
│   ├── users/
│   │   ├── models.py
│   │   ├── serializers.py
│   │   ├── views.py
│   │   └── urls.py
│   ├── authentication/    
│   │   ├── views.py         (RegisterView, LoginView, LogoutView)
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── requests/
│   │   ├── models.py
│   │   ├── views.py
│   │   ├── serializers.py
│   │   └── urls.py
│   ├── comments/
│   │   ├── models.py
│   │   └── ...
│   └── history/
│       ├── models.py
│       └── ...
├── manage.py
└── README.md
```

---

**Dernière mise à jour**: 3 mars 2026 
