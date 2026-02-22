from django.db import models
from django.conf import settings


class Request(models.Model):
    class RequestStatus(models.TextChoices):
        BROUILLON = "BROUILLON", "Brouillon"
        SOUMISE = "SOUMISE", "Soumise"
        EN_COURS = "EN_COURS", "En cours"
        APPROUVEE = "APPROUVEE", "Approuvée"
        REJETEE = "REJETEE", "Rejetée"
        ANNULEE = "ANNULEE", "Annulée"

    class RequestType(models.TextChoices):
        MATERIEL = "MATERIEL", "Matériel"
        REMBOURSEMENT = "REMBOURSEMENT", "Remboursement"
        LOGICIEL = "LOGICIEL", "Logiciel"
        AUTRE = "AUTRE", "Autre"

    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, default="")
    type = models.CharField(max_length=30, choices=RequestType.choices)
    status = models.CharField(max_length=20, choices=RequestStatus.choices, default=RequestStatus.SOUMISE)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT, #on delete Restrict
        related_name="requests",
    )

    def __str__(self):
        return f"{self.id} - {self.title}"
