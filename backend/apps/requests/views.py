from rest_framework.generics import ListAPIView, CreateAPIView, ListCreateAPIView, RetrieveAPIView
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated

from apps.requests.models import Request
from apps.history.models import Historique
from apps.comments.models import Commentaire
from config.custom_exception_handler import standardized_error_response
from .serializers import (
    RequestListSerializer,
    RequestSerializer,
    RequestStatusChangeSerializer,
)


class RequestListView(ListCreateAPIView):
    """
    GET  /api/requests/  — list (filtered by role)
    POST /api/requests/  — create new request
    """
    permission_classes = [IsAuthenticated]

    def get_serializer_class(self):
        return RequestSerializer if self.request.method == "POST" else RequestListSerializer

    def get_queryset(self):
        user = self.request.user
        # Optimisation : select_related("owner") évite les requêtes N+1
        # sur les champs owner_nom dans le serializer
        qs = Request.objects.select_related("owner")
        if user.role in ["GESTIONNAIRE", "ADMIN"]:
            return qs.order_by("-created_at")
        return qs.filter(owner=user).order_by("-created_at")

    def perform_create(self, serializer):
        instance = serializer.save(owner=self.request.user)

        # Log CREATION event in history
        Historique.objects.create(
            demande        = instance,
            user           = self.request.user,
            event_type     = Historique.EventType.CREATION,
            ancien_statut  = "",
            nouveau_statut = instance.status,
            commentaire    = "",
        )


class RequestDetailView(RetrieveAPIView):
    """
    GET /api/requests/<id>/
    """
    serializer_class   = RequestSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        # Optimisation : select_related("owner") évite une requête SQL supplémentaire
        # pour charger le propriétaire lors de l'affichage du détail
        qs = Request.objects.select_related("owner")
        if user.role in ["GESTIONNAIRE", "ADMIN"]:
            return qs
        return qs.filter(owner=user)


class RequestViewSet(viewsets.ViewSet):
    permission_classes = [IsAuthenticated]

    def _get_object(self, pk):
        try:
            return Request.objects.get(pk=pk)
        except Request.DoesNotExist:
            return None

    def update(self, request, pk=None):
        """
        PUT /api/requests/<id>/edit/
        Only the owner can edit, and only when status is SOUMISE.
        """
        instance = self._get_object(pk)
        if instance is None:
            return standardized_error_response(
                status.HTTP_404_NOT_FOUND,
                "Demande non trouvée.",
                None,
            )

        user = request.user
        if user.role not in ["GESTIONNAIRE", "ADMIN"] and instance.owner != user:
            return standardized_error_response(
                status.HTTP_403_FORBIDDEN,
                "Accès refusé : vous ne pouvez modifier que vos propres demandes.",
                None,
            )

        if user.role == "UTILISATEUR" and instance.status != Request.RequestStatus.SOUMISE:
            return standardized_error_response(
                status.HTTP_403_FORBIDDEN,
                "Modification interdite : seule une demande soumise peut être modifiée.",
                None,
            )

        allowed_fields = ["title", "description", "type"]
        update_data = {f: request.data[f] for f in allowed_fields if f in request.data}
        if not update_data:
            return standardized_error_response(
                status.HTTP_400_BAD_REQUEST,
                "Aucun champ valide à mettre à jour.",
                None,
            )

        serializer = RequestSerializer(instance, data=update_data, partial=True)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(
            RequestListSerializer(instance).data,
            status=status.HTTP_200_OK,
        )

    def change_status(self, request, pk=None):
        """
        PATCH /api/requests/<id>/status/
        Gestionnaire only. Validates transitions and records history.
        """
        instance = self._get_object(pk)
        if instance is None:
            return standardized_error_response(
                status.HTTP_404_NOT_FOUND,
                "Demande non trouvée.",
                None,
            )

        if request.user.role not in ["GESTIONNAIRE", "ADMIN"]:
            return standardized_error_response(
                status.HTTP_403_FORBIDDEN,
                "Accès refusé : seul un gestionnaire peut changer le statut.",
                None,
            )

        serializer = RequestStatusChangeSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

        new_status = serializer.validated_data["status"]
        old_status = instance.status

        if new_status == old_status:
            return standardized_error_response(
                status.HTTP_400_BAD_REQUEST,
                "Le nouveau statut doit être différent de l'ancien.",
                None,
            )

        RS = Request.RequestStatus
        allowed_transitions = {
            RS.SOUMISE:   {RS.EN_COURS},
            RS.EN_COURS:  {RS.APPROUVEE, RS.REJETEE},
            RS.APPROUVEE: set(),
            RS.REJETEE:   set(),
        }

        STATUS_LABELS = {
            "SOUMISE":   "Soumise",
            "EN_COURS":  "En cours",
            "APPROUVEE": "Approuvée",
            "REJETEE":   "Rejetée",
        }
        old_label = STATUS_LABELS.get(old_status, old_status)
        new_label = STATUS_LABELS.get(new_status, new_status)

        if new_status not in allowed_transitions.get(old_status, set()):
            return standardized_error_response(
                status.HTTP_400_BAD_REQUEST,
                f"Transition interdite : {old_label} → {new_label}.",
                None,
            )

        instance.status = new_status
        instance.save()

        # Record status change in history
        Historique.objects.create(
            demande        = instance,
            user           = request.user,
            event_type     = Historique.EventType.STATUT,
            ancien_statut  = old_status,
            nouveau_statut = new_status,
            commentaire    = "",
        )

        return Response(
            RequestSerializer(instance).data,
            status=status.HTTP_200_OK,
        )
