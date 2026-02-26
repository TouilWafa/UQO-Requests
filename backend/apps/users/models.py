from django.contrib.auth.models import AbstractUser, BaseUserManager
from django.db import models
from django.core.exceptions import ValidationError


class UserManager(BaseUserManager):
    use_in_migrations = True

    def _create_user(self, email, password, **extra_fields):
        if not email:
            raise ValueError("L'email est obligatoire.")
        email = self.normalize_email(email)

        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        extra_fields.setdefault("is_active", True)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("is_active", True)

        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser doit avoir is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser doit avoir is_superuser=True.")

        return self._create_user(email, password, **extra_fields)


class User(AbstractUser):
    # On supprime le username classique car on va faire l'authentification avec l'email
    username = None

    class RoleChoices(models.TextChoices):
        UTILISATEUR = "UTILISATEUR", "Utilisateur"
        GESTIONNAIRE = "GESTIONNAIRE", "Gestionnaire"
        ADMIN = "ADMIN", "Admin"

    class StatutCompteChoices(models.TextChoices):
        ACTIF = "actif", "Actif"
        INACTIF = "inactif", "Inactif"

    matricule = models.CharField(max_length=50, unique=True)
    email = models.EmailField(unique=True)

    role = models.CharField(
        max_length=20,
        choices=RoleChoices.choices,
        default=RoleChoices.UTILISATEUR,
    )

    statut_compte = models.CharField(
        max_length=10,
        choices=StatutCompteChoices.choices,
        default=StatutCompteChoices.ACTIF,
    )

    date_creation = models.DateTimeField(auto_now_add=True)
    date_desactivation = models.DateTimeField(null=True, blank=True)

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["matricule"]

    
    objects = UserManager()

    def clean(self):
        super().clean()
        if self.statut_compte == self.StatutCompteChoices.ACTIF and self.date_desactivation is not None:
            raise ValidationError("date_desactivation doit être NULL si statut actif.")
        if self.date_desactivation and self.date_creation and self.date_desactivation < self.date_creation:
            raise ValidationError("date_desactivation doit être >= date_creation.")