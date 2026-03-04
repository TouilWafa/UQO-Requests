from django.urls import path
# Endpoints déplacés vers apps.auth :
# - POST /api/auth/register/
# - POST /api/auth/login/
# - POST /api/auth/logout/
# Cette app contient uniquement le modèle User.
# Les endpoints de profil peuvent être ajoutés ici si besoin.

urlpatterns = [
    # À compléter si besoin (e.g., GET /api/users/profile/)
]