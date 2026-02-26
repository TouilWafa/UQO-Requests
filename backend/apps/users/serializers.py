from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
import uuid

User = get_user_model()


class RegisterSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        email = value.lower().strip()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("Un compte avec cet email existe déjà.")
        return email

    def validate(self, attrs):
        pw = attrs.get("password")
        pw2 = attrs.get("password_confirm")

        if pw != pw2:
            raise serializers.ValidationError(
                {"password_confirm": "Les mots de passe ne correspondent pas."}
            )

        # Utilise les validateurs Django (longueur, common password, etc.)
        validate_password(pw)

        return attrs

    def _generate_unique_matricule(self) -> str:
        """
        Ton modèle exige matricule (unique). Comme ce n'est pas dans le scope front,
        on le génère côté serveur.
        """
        while True:
            candidate = f"MAT-{uuid.uuid4().hex[:10].upper()}"
            if not User.objects.filter(matricule=candidate).exists():
                return candidate

    def create(self, validated_data):
        full_name = validated_data["full_name"].strip()
        email = validated_data["email"]
        password = validated_data["password"]

        # Split basique du full_name -> first_name / last_name
        parts = full_name.split()
        if len(parts) == 0:
            first_name = ""
            last_name = ""
        elif len(parts) == 1:
            first_name = parts[0]
            last_name = ""
        else:
            first_name = parts[0]
            last_name = " ".join(parts[1:])

        user = User(
            email=email,
            matricule=self._generate_unique_matricule(),
            first_name=first_name,
            last_name=last_name,
        )

        # Force rôle utilisateur et empêche toute inscription en tant que gestionnaire/admin
        if hasattr(User, "RoleChoices"):
            user.role = User.RoleChoices.UTILISATEUR
        else:
            # fallback si jamais role n'existe pas
            if hasattr(user, "role"):
                user.role = "UTILISATEUR"

        # Sécurité supplémentaire
        if hasattr(user, "is_staff"):
            user.is_staff = False
        if hasattr(user, "is_superuser"):
            user.is_superuser = False

        # Hash mot de passe
        user.set_password(password)
        user.save()
        return user