from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
import uuid

User = get_user_model()


class RegisterSerializer(serializers.Serializer):
    """Sérialiseur pour l'inscription (email + password)"""
    
    full_name = serializers.CharField(max_length=255)
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        """Vérifier que l'email n'existe pas déjà"""
        email = value.lower().strip()
        if User.objects.filter(email=email).exists():
            raise serializers.ValidationError("Un compte avec cet email existe déjà.")
        return email

    def validate(self, attrs):
        """Vérifier que les mots de passe correspondent et sont valides"""
        pw = attrs.get("password")
        pw2 = attrs.get("password_confirm")

        if pw != pw2:
            raise serializers.ValidationError(
                {"password_confirm": "Les mots de passe ne correspondent pas."}
            )

        # Utiliser les validateurs Django (longueur, common password, etc.)
        validate_password(pw)

        return attrs

    def _generate_unique_matricule(self) -> str:
        """Générer un matricule unique pour le modèle User"""
        while True:
            candidate = f"MAT-{uuid.uuid4().hex[:10].upper()}"
            if not User.objects.filter(matricule=candidate).exists():
                return candidate

    def create(self, validated_data):
        """Créer l'utilisateur avec les données validées"""
        full_name = validated_data["full_name"].strip()
        email = validated_data["email"].lower().strip()
        password = validated_data["password"]

        # Séparer le full_name en first_name et last_name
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

        # Forcer le rôle à UTILISATEUR (pas d'inscription en GESTIONNAIRE/ADMIN)
        if hasattr(User, "RoleChoices"):
            user.role = User.RoleChoices.UTILISATEUR
        
        # Sécurité
        if hasattr(user, "is_staff"):
            user.is_staff = False
        if hasattr(user, "is_superuser"):
            user.is_superuser = False

        # Hash du mot de passe
        user.set_password(password)
        user.save()
        return user


class LoginSerializer(serializers.Serializer):
    """Sérialiseur pour le login (email + password)"""
    
    email = serializers.EmailField()
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        """Vérifier les identifiants"""
        email = attrs.get("email", "").lower().strip()
        password = attrs.get("password", "")

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError("Email ou mot de passe incorrect.")

        if not user.check_password(password):
            raise serializers.ValidationError("Email ou mot de passe incorrect.")

        if not user.is_active:
            raise serializers.ValidationError("Cet utilisateur est inactif.")

        attrs["user"] = user
        return attrs
