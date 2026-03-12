from rest_framework import status
from rest_framework.permissions import AllowAny, IsAuthenticated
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
    Retourne user + tokens JWT en JSON (stockés en localStorage côté client).
    
    Expect: {
        "email": "alice@example.com",
        "password": "SecurePass123"
    }
    
    Response: {
        "user": {"id": 1, "email": "alice@example.com", "role": "UTILISATEUR"},
        "access": "eyJ0eXAi...",
        "refresh": "eyJ0eXAi..."
    }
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

        # Retourner user + tokens en JSON (localStorage pour le frontend)
        return Response(
            {
                "user": {
                    "id": user.id,
                    "email": user.email,
                    "first_name": user.first_name,
                    "last_name": user.last_name,
                    "role": getattr(user, "role", "UTILISATEUR"),
                },
                "access": str(refresh.access_token),
                "refresh": str(refresh),
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """
    POST /api/auth/logout/
    
    Logout successif. Les tokens sont effacés côté client depuis localStorage.
    """
    permission_classes = [IsAuthenticated]

    def post(self, request):
        return Response(
            {"message": "Logout réussi."},
            status=status.HTTP_200_OK,
        )
