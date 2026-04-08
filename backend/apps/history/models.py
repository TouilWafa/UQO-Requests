from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError

from apps.requests.models import Request


class Historique(models.Model):

    class EventType(models.TextChoices):
        CREATION       = "CREATION",        "Création"
        STATUT         = "STATUT",          "Changement de statut"
        COMMENTAIRE    = "COMMENTAIRE",     "Commentaire ajouté"

    demande = models.ForeignKey(
        Request,
        on_delete=models.CASCADE,
        related_name="historiques",
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="historiques",
    )

    event_type      = models.CharField(
        max_length=20,
        choices=EventType.choices,
        default=EventType.STATUT,
    )
    date_changement = models.DateTimeField(auto_now_add=True)
    ancien_statut   = models.CharField(max_length=20, blank=True, default="")
    nouveau_statut  = models.CharField(max_length=20, blank=True, default="")
    commentaire     = models.TextField(blank=True, default="")

    class Meta:
        ordering = ["date_changement"]

    def clean(self):
        super().clean()
        if self.event_type == self.EventType.STATUT:
            if self.ancien_statut == self.nouveau_statut:
                raise ValidationError(
                    "ancien_statut doit être différent de nouveau_statut."
                )
            allowed = {choice[0] for choice in Request.RequestStatus.choices}
            if self.ancien_statut not in allowed or self.nouveau_statut not in allowed:
                raise ValidationError(
                    "Les statuts doivent appartenir à la liste des statuts autorisés."
                )

    def __str__(self):
        if self.event_type == self.EventType.CREATION:
            return f"Demande {self.demande_id} créée"
        if self.event_type == self.EventType.COMMENTAIRE:
            return f"Commentaire sur demande {self.demande_id}"
        return f"{self.demande_id}: {self.ancien_statut} -> {self.nouveau_statut}"