from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

# L'authentification (registration, login, logout) est gérée dans apps.auth
# Cette app contient uniquement le modèle User et peut contenir des
# endpoints de profil utilisateur à l'avenir (e.g., GET profile, PUT profile).
