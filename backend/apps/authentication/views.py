from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model

from .serializers import RegisterSerializer, LoginSerializer

User = get_user_model()


class RegisterView(APIView):
    """
    POST /api/auth/register/
    
    Inscription d'un nouvel utilisateur.
    Expect: {
        "full_name": "Alice Martin",
        "email": "alice@example.com",
        "password": "SecurePass123",
        "password_confirm": "SecurePass123"
    }
    """
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(
                {"message": "Inscription réussie. Vous pouvez maintenant vous connecter."},
                status=status.HTTP_201_CREATED,
            )

        return Response(
            {"errors": serializer.errors},
            status=status.HTTP_400_BAD_REQUEST,
        )


class LoginView(APIView):
    """
    POST /api/auth/login/
    
    Authentification avec email + password.
    Retourne user et définit des cookies HttpOnly pour les tokens.
    
    Expect: {
        "email": "alice@example.com",
        "password": "SecurePass123"
    }
    
    Response: {
        "user": {
            "id": 1,
            "email": "alice@example.com",
            "first_name": "Alice"
        }
    }
    Cookies (HttpOnly): access, refresh
    """
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(
                {"errors": serializer.errors},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = serializer.validated_data.get("user")

        # Générer les tokens JWT
        refresh = RefreshToken.for_user(user)

        response = Response(
            {
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": getattr(user, "role", "UTILISATEUR"),
                },
            },
            status=status.HTTP_200_OK,
        )

        # Définir les cookies HttpOnly
        response.set_cookie(
            key="access",
            value=str(refresh.access_token),
            max_age=15 * 60,  # 15 minutes
            secure=False,  # Set True en production avec HTTPS
            httponly=True,
            samesite="Lax",
        )
        response.set_cookie(
            key="refresh",
            value=str(refresh),
            max_age=7 * 24 * 60 * 60,  # 7 jours
            secure=False,  # Set True en production avec HTTPS
            httponly=True,
            samesite="Lax",
        )

        return response


class LogoutView(APIView):
    """
    POST /api/auth/logout/
    
    Efface les cookies HttpOnly contenant les tokens JWT.
    """
    permission_classes = [AllowAny]

    def post(self, request):
        response = Response(
            {"message": "Logout réussi."},
            status=status.HTTP_200_OK,
        )
        
        # Effacer les cookies HttpOnly
        response.delete_cookie("access", samesite="Lax")
        response.delete_cookie("refresh", samesite="Lax")
        
        return response
