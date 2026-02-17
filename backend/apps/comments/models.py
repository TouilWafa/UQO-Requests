from django.db import models
from django.conf import settings
from apps.requests.models import Request


class Commentaire(models.Model):
    contenu = models.TextField()
    date_de_creation = models.DateTimeField(auto_now_add=True)

    # ON DELETE RESTRICT -> PROTECT
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="commentaires",
    )

    # ON DELETE CASCADE -> tout commentaire disparaît si la demande disparaît
    demande = models.ForeignKey(
        Request,
        on_delete=models.CASCADE,
        related_name="commentaires",
    )

    def __str__(self):
        return f"Commentaire {self.id} (Demande {self.demande_id})"
