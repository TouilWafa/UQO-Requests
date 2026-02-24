from django.db import models
from django.conf import settings
from django.core.exceptions import ValidationError
from apps.requests.models import Request


class Historique(models.Model):
    date_changement = models.DateTimeField(auto_now_add=True)
    ancien_statut = models.CharField(max_length=20)
    nouveau_statut = models.CharField(max_length=20)
    commentaire = models.TextField(blank=True, default="") 

    # ON DELETE CASCADE vers Demande
    demande = models.ForeignKey(
        Request,
        on_delete=models.CASCADE,
        related_name="historiques",
    )

    # ON DELETE RESTRICT vers User -> PROTECT
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="historiques",
    )

    def clean(self):
        super().clean()
        if self.ancien_statut == self.nouveau_statut:
            raise ValidationError("ancien_statut doit être différent de nouveau_statut.")

        # Forcer les valeurs de statut à être dans la même liste que Demande
        allowed = {choice[0] for choice in Request.RequestStatus.choices}
        if self.ancien_statut not in allowed or self.nouveau_statut not in allowed:
            raise ValidationError("ancien_statut / nouveau_statut doivent appartenir à la liste des statuts autorisés.")

    def __str__(self):
        return f"{self.demande_id}: {self.ancien_statut} -> {self.nouveau_statut}"
