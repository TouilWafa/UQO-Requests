import re
import uuid

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import IntegrityError
from rest_framework import serializers

User = get_user_model()

# ── Helpers ───────────────────────────────────────────────────────────────────

NAME_REGEX = re.compile(r"^[^\W\d_][\w\s\-']*$", re.UNICODE)

def normalize_name(value):
    return re.sub(r"\s+", " ", value).strip()


# ── Serializers ───────────────────────────────────────────────────────────────

class RegisterSerializer(serializers.Serializer):
    first_name       = serializers.CharField(min_length=2, max_length=50)
    last_name        = serializers.CharField(min_length=2, max_length=50)
    email            = serializers.EmailField(max_length=254)
    password         = serializers.CharField(write_only=True, min_length=8, max_length=128)
    password_confirm = serializers.CharField(write_only=True, min_length=8, max_length=128)

    def _validate_name(self, value, label):
        name = normalize_name(value)
        if len(name) < 2:
            raise serializers.ValidationError(
                f"Le {label} doit contenir au moins 2 caractères."
            )
        if not NAME_REGEX.match(name):
            raise serializers.ValidationError(
                f"Le {label} ne peut contenir que des lettres, tirets et apostrophes."
            )
        return name

    def validate_first_name(self, value):
        return self._validate_name(value, "prénom")

    def validate_last_name(self, value):
        return self._validate_name(value, "nom")

    def validate_email(self, value):
        return value.lower().strip()

    def validate_password(self, value):
        if not re.search(r"[A-Z]", value):
            raise serializers.ValidationError(
                "Le mot de passe doit contenir au moins une majuscule."
            )
        if not re.search(r"[0-9]", value):
            raise serializers.ValidationError(
                "Le mot de passe doit contenir au moins un chiffre."
            )
        if not re.search(r"[^A-Za-z0-9]", value):
            raise serializers.ValidationError(
                "Le mot de passe doit contenir au moins un caractère spécial."
            )
        validate_password(value)
        return value

    def validate(self, attrs):
        if attrs.get("password") != attrs.get("password_confirm"):
            raise serializers.ValidationError(
                {"password_confirm": "Les mots de passe ne correspondent pas."}
            )
        return attrs

    def _generate_unique_matricule(self):
        return f"MAT-{uuid.uuid4().hex[:16].upper()}"

    def create(self, validated_data):
        validated_data.pop("password_confirm", None)

        user = User(
            email=validated_data["email"],
            matricule=self._generate_unique_matricule(),
            first_name=validated_data["first_name"],
            last_name=validated_data["last_name"],
            is_staff=False,
            is_superuser=False,
        )

        if hasattr(User, "RoleChoices"):
            user.role = User.RoleChoices.UTILISATEUR

        user.set_password(validated_data["password"])

        try:
            user.save()
        except IntegrityError:
            raise serializers.ValidationError(
                {"email": "Impossible de créer le compte."}
            )

        return user


class LoginSerializer(serializers.Serializer):
    email    = serializers.EmailField(max_length=254)
    password = serializers.CharField(write_only=True, max_length=128)

    def validate(self, attrs):
        email    = attrs.get("email", "").lower().strip()
        password = attrs.get("password", "")

        generic_error = "Email ou mot de passe incorrect."

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            raise serializers.ValidationError(generic_error)

        if not user.check_password(password):
            raise serializers.ValidationError(generic_error)

        if not user.is_active:
            raise serializers.ValidationError("Cet utilisateur est inactif.")

        attrs["user"] = user
        return attrs


# ── NEW ───────────────────────────────────────────────────────────────────────

class ChangePasswordSerializer(serializers.Serializer):
    """Changement de mot de passe pour un utilisateur authentifié."""

    current_password = serializers.CharField(write_only=True, max_length=128)
    new_password     = serializers.CharField(write_only=True, min_length=8, max_length=128)
    confirm_password = serializers.CharField(write_only=True, min_length=8, max_length=128)

    def validate_current_password(self, value):
        user = self.context["request"].user
        if not user.check_password(value):
            raise serializers.ValidationError("Le mot de passe actuel est incorrect.")
        return value

    def validate_new_password(self, value):
        if not re.search(r"[A-Z]", value):
            raise serializers.ValidationError(
                "Le mot de passe doit contenir au moins une majuscule."
            )
        if not re.search(r"[0-9]", value):
            raise serializers.ValidationError(
                "Le mot de passe doit contenir au moins un chiffre."
            )
        if not re.search(r"[^A-Za-z0-9]", value):
            raise serializers.ValidationError(
                "Le mot de passe doit contenir au moins un caractère spécial."
            )
        validate_password(value)
        return value

    def validate(self, attrs):
        if attrs.get("new_password") != attrs.get("confirm_password"):
            raise serializers.ValidationError(
                {"confirm_password": "Les mots de passe ne correspondent pas."}
            )
        if attrs.get("new_password") == attrs.get("current_password"):
            raise serializers.ValidationError(
                {"new_password": "Le nouveau mot de passe doit être différent de l'actuel."}
            )
        return attrs

    def save(self):
        user = self.context["request"].user
        user.set_password(self.validated_data["new_password"])
        user.save()
        return user