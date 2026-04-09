from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError


def validate_min_length_two(value):
    if len(value.strip()) < 2:
        raise ValidationError('Le champ doit contenir au moins 2 caractères')
    
def validate_min_length_ten(value):
    if len(value.strip()) < 10:
        raise ValidationError('La description doit contenir au moins 10 caractères')



class Request(models.Model):

    class RequestStatus(models.TextChoices):
        SOUMISE   = "SOUMISE",   "Soumise"
        EN_COURS  = "EN_COURS",  "En cours"
        APPROUVEE = "APPROUVEE", "Approuvée"
        REJETEE   = "REJETEE",   "Rejetée"

    class RequestType(models.TextChoices):
        MATERIEL      = "MATERIEL",      "Matériel"
        REMBOURSEMENT = "REMBOURSEMENT", "Remboursement"
        LOGICIEL      = "LOGICIEL",      "Logiciel"
        AUTRE         = "AUTRE",         "Autre"

    title       = models.CharField(max_length=255, validators=[validate_min_length_two])
    description = models.TextField(validators=[validate_min_length_ten])
    type        = models.CharField(max_length=30, choices=RequestType.choices)
    status      = models.CharField(
        max_length=20,
        choices=RequestStatus.choices,
        default=RequestStatus.SOUMISE,
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="requests",
    )

    def __str__(self):
        return f"{self.id} - {self.title}"