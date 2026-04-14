from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from apps.requests.models import Request
from .models import Historique
from .serializers import HistoriqueSerializer


class RequestHistoryView(generics.ListAPIView):
    """
    GET /api/requests/<request_id>/history/
    Returns the full ordered history of a request.
    - Gestionnaire/Admin: access to all requests
    - Utilisateur: only their own requests
    """
    serializer_class   = HistoriqueSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user    = self.request.user
        demande = get_object_or_404(Request, pk=self.kwargs["request_id"])

        if user.role not in ["GESTIONNAIRE", "ADMIN"] and demande.owner_id != user.id:
            raise PermissionDenied(
                "Vous ne pouvez pas accéder à l'historique de cette demande."
            )

        # Optimisation : select_related("user") évite les requêtes N+1
        # si le serializer affiche des informations sur l'utilisateur
        # qui a effectué chaque action de l'historique
        return (
            Historique.objects
            .filter(demande=demande)
            .select_related("user")
            .order_by("date_changement")
        )
