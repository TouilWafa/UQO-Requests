# Optimisation Backend — UQO-Requests

**Projet :** `inf1743-projet-debug-squad`  
**Stack :** Django REST Framework · PostgreSQL · JWT  
**Fichier à placer à la racine du dépôt**

---

## Contexte

Dans le cadre de l'amélioration continue du projet, une analyse du code backend a été réalisée afin d'identifier des problèmes concrets de performance, de sécurité et de maintenabilité. Cinq optimisations ont été sélectionnées, implementées et documentées ci-dessous.

---

## Optimisation 1 — Élimination des requêtes N+1 avec `select_related`

### Problème identifié

Les vues qui retournent des listes de demandes ou de commentaires accédaient à l'utilisateur associé (`owner`, `user`) via des champs calculés dans les serializers, sans indiquer à Django de charger ces relations en avance. Résultat : pour chaque objet dans la liste, Django exécutait une requête SQL séparée pour récupérer l'utilisateur correspondant.

**Exemple concret :** une liste de 20 commentaires déclenchait 20 requêtes supplémentaires juste pour afficher le nom de l'auteur, soit 21 requêtes au total au lieu d'1 seule.

### Solution appliquée

Ajout de `select_related("owner")` et `select_related("user")` dans les méthodes `get_queryset()` des vues concernées. Django génère alors une seule requête SQL avec un `JOIN`, peu importe la taille de la liste.

**Fichiers modifiés :**
- `backend/apps/requests/views.py`
- `backend/apps/comments/views.py`
- `backend/apps/history/views.py`

**Avant :**
```python
def get_queryset(self):
    return Request.objects.filter(owner=user).order_by("-created_at")
```

**Après :**
```python
def get_queryset(self):
    return Request.objects.select_related("owner").filter(owner=user).order_by("-created_at")
```

**Impact :** réduction du nombre de requêtes SQL proportionnelle à la taille des listes — gain de performance significatif sur les pages de tableau de bord.

---

## Optimisation 2 — Blacklist du refresh token à la déconnexion

### Problème identifié

Le endpoint `POST /api/auth/logout/` se contentait de retourner un message de succès sans invalider le token JWT côté serveur. Un token intercepté ou volé restait utilisable jusqu'à son expiration naturelle (7 jours), même après une déconnexion explicite de l'utilisateur.

```python
# Ancien comportement — déconnexion cosmétique
class LogoutView(APIView):
    def post(self, request):
        return Response({"message": "Logout réussi."})
```

### Solution appliquée

Activation du module de blacklist de `djangorestframework-simplejwt` et modification du `LogoutView` pour invalider le refresh token à la déconnexion. Le token est ajouté à une liste noire en base de données et ne peut plus être utilisé.

**Fichiers modifiés :**
- `backend/config/settings.py` — ajout de `rest_framework_simplejwt.token_blacklist` dans `INSTALLED_APPS` et activation de `BLACKLIST_AFTER_ROTATION`
- `backend/apps/authentication/views.py` — nouveau comportement du logout

**Migration requise après ce changement :**
```bash
python manage.py migrate
```

**Impact :** un utilisateur déconnecté ne peut plus réutiliser son ancien refresh token pour obtenir de nouveaux access tokens.

---

## Optimisation 3 — Limitation du débit sur les endpoints d'authentification (Throttling)

### Problème identifié

Les endpoints `POST /api/auth/login/` et `POST /api/auth/register/` étaient accessibles sans aucune limite de débit. N'importe qui pouvait envoyer des milliers de tentatives de connexion par seconde, rendant l'application vulnérable aux attaques par force brute sur les mots de passe.

### Solution appliquée

Ajout d'un système de throttling via Django REST Framework. Une classe de throttle personnalisée `LoginRateThrottle` limite les tentatives de connexion à **5 requêtes par minute** par adresse IP. Un throttle global est également configuré pour les utilisateurs anonymes et authentifiés.

**Fichiers modifiés / créés :**
- `backend/config/settings.py` — ajout de la configuration throttle dans `REST_FRAMEWORK`
- `backend/config/throttles.py` — nouveau fichier contenant `LoginRateThrottle`
- `backend/apps/authentication/views.py` — application du throttle sur `LoginView`

**Impact :** un attaquant est limité à 5 tentatives de connexion par minute par IP, ce qui rend les attaques par force brute inefficaces en pratique.

---

## Optimisation 4 — Extraction de la validation du mot de passe en fonction réutilisable

### Problème identifié

La logique de validation de robustesse du mot de passe (vérification de majuscule, chiffre, caractère spécial) était dupliquée à l'identique dans deux serializers : `RegisterSerializer.validate_password` et `ChangePasswordSerializer.validate_new_password`. Toute modification des règles aurait dû être appliquée dans les deux endroits, avec risque d'incohérence.

### Solution appliquée

Extraction de la logique dans une fonction utilitaire `validate_password_strength()` définie une seule fois dans `serializers.py`. Les deux serializers délèguent maintenant à cette fonction.

**Fichier modifié :**
- `backend/apps/authentication/serializers.py`

**Avant :**
```python
# Même bloc de code présent 2 fois
if not re.search(r"[A-Z]", value):
    raise serializers.ValidationError("...")
if not re.search(r"[0-9]", value):
    raise serializers.ValidationError("...")
...
```

**Après :**
```python
def validate_password_strength(value):
    """Règles de robustesse centralisées — utilisées par Register et ChangePassword."""
    ...

class RegisterSerializer(serializers.Serializer):
    def validate_password(self, value):
        return validate_password_strength(value)
```

**Impact :** maintenabilité améliorée — les règles de mot de passe sont définies une seule fois et cohérentes partout dans l'application.

---

## Optimisation 5 — Suppression du double appel à `_get_request()` dans les commentaires

### Problème identifié

Dans `RequestCommentListCreateView`, la méthode privée `_get_request()` effectue un `get_object_or_404` qui déclenche une requête SQL en base. Or, cette méthode était appelée deux fois dans le même cycle de traitement d'une requête : une première fois dans `get_queryset()` et une deuxième fois dans `perform_create()`, générant deux requêtes identiques pour charger la même demande.

### Solution appliquée

Ajout d'un mécanisme de cache sur l'instance de la vue via `hasattr`. La demande n'est chargée qu'une seule fois et réutilisée lors du deuxième appel.

**Fichier modifié :**
- `backend/apps/comments/views.py`

**Avant :**
```python
def _get_request(self):
    return get_object_or_404(Request, pk=self.kwargs["request_id"])
    # appelée 2 fois → 2 requêtes SQL identiques
```

**Après :**
```python
def _get_request(self):
    if not hasattr(self, "_demande_cache"):
        self._demande_cache = get_object_or_404(Request, pk=self.kwargs["request_id"])
    return self._demande_cache
    # appelée 2 fois → 1 seule requête SQL
```

**Impact :** réduction de moitié des requêtes SQL lors de la création d'un commentaire.

---

## Résumé des modifications

| # | Optimisation | Fichier(s) modifié(s) | Type |
|---|---|---|---|
| 1 | `select_related` sur les listes | `requests/views.py`, `comments/views.py`, `history/views.py` | Performance |
| 2 | Blacklist du refresh token au logout | `authentication/views.py`, `settings.py` | Sécurité |
| 3 | Throttling sur le login | `settings.py`, `config/throttles.py`, `authentication/views.py` | Sécurité |
| 4 | Validation mot de passe centralisée | `authentication/serializers.py` | Maintenabilité |
| 5 | Cache `_get_request()` | `comments/views.py` | Performance |
