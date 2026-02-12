from django.db import models
from django.conf import settings

## le modele de la demande 
class Request(models.Model):

    #la classe interne qui va determiner la liste des valeurs possibles pour statut
    class StatusChoices(models.TextChoices):
        BROUILLON = "BROUILLON", "Brouillon"
        SOUMISE = "SOUMISE", "Soumise"
        EN_COURS = "EN_COURS", "En cours"
        APPROUVEE = "APPROUVEE", "Approuvée"
        REJETEE = "REJETEE", "Rejetée"
        ANNULEE = "ANNULEE", "Annulée"
    # Champs métier
    title = models.CharField(max_length=255)
    type_demande = models.CharField(max_length=50)
    description = models.TextField()

    status = models.CharField(
        max_length=20,
        choices=StatusChoices.choices,
        default=StatusChoices.SOUMISE,
    )

    fichiers_joints = models.FileField(
        upload_to="requests/",
        null=True,
        blank=True
    )

    # Dates automatiques
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    # Relation vers User (créateur) foreign key avec ondelete restrict 
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT, #si on essaye de supprimer un user qui a des demandes django leve une erreur 
        related_name="requests"
    )

    def __str__(self):
        return f"{self.id} - {self.title}"
