from django.contrib.auth.models import AbstractUser
from django.db import models
from django.core.exceptions import ValidationError


class User(AbstractUser):

    # On supprime l'obligation du username classique car on va faire lauthentification avec lemail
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

    def clean(self):
        super().clean()
        if self.statut_compte == self.StatutCompteChoices.ACTIF and self.date_desactivation is not None:
            raise ValidationError("date_desactivation doit être NULL si statut actif.")
        if self.date_desactivation and self.date_creation and self.date_desactivation < self.date_creation:
            raise ValidationError("date_desactivation doit être >= date_creation.")
