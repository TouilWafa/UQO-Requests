from rest_framework.generics import ListAPIView, CreateAPIView, ListCreateAPIView
from rest_framework import viewsets, status, serializers
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.contrib.auth import get_user_model

from apps.requests.models import Request
from apps.history.models import Historique
from apps.comments.models import Commentaire
from .serializers import (
    RequestListSerializer,
    RequestSerializer,
    RequestStatusChangeSerializer
)

User = get_user_model()


class RequestListOnlyView(ListAPIView):
    """
    GET /api/requests/list/
    """
    serializer_class = RequestListSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        role = (self.request.headers.get("X-ROLE") or
                self.request.query_params.get("role") or
                "UTILISATEUR").upper()

        user_id = self.request.headers.get("X-USER-ID") or \
                  self.request.query_params.get("user_id")

        qs = Request.objects.all().order_by("-created_at")

        if role == "GESTIONNAIRE":
            return qs.exclude(status=Request.RequestStatus.BROUILLON)

        if user_id:
            return qs.filter(owner_id=user_id)

        return qs.none()


class RequestCreateView(CreateAPIView):
    """
    POST /api/requests/create/
    """
    serializer_class = RequestListSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        user_id = self.request.headers.get("X-USER-ID") or \
                  self.request.query_params.get("user_id")

        if not user_id:
            raise serializers.ValidationError({"detail": "X-USER-ID requis."})

        user = User.objects.filter(id=user_id).first()
        if not user:
            raise serializers.ValidationError({"detail": "Utilisateur invalide."})

        serializer.save(owner=user)


class RequestListView(ListCreateAPIView):
    """
    GET  /api/requests/
    POST /api/requests/
    """

    permission_classes = [AllowAny]

    def get_serializer_class(self):
        return RequestSerializer if self.request.method == "POST" else RequestListSerializer

    def get_queryset(self):
        role = (self.request.headers.get("X-ROLE") or
                self.request.query_params.get("role") or
                "UTILISATEUR").upper()

        user_id = self.request.headers.get("X-USER-ID") or \
                  self.request.query_params.get("user_id")

        qs = Request.objects.all().order_by("-created_at")

        if role == "GESTIONNAIRE":
            return qs.exclude(status=Request.RequestStatus.BROUILLON)

        if user_id:
            return qs.filter(owner_id=user_id)

        return qs.none()

    def perform_create(self, serializer):
        user_id = self.request.headers.get("X-USER-ID") or \
                  self.request.query_params.get("user_id")

        if not user_id:
            raise serializers.ValidationError({"detail": "X-USER-ID requis."})

        user = User.objects.filter(id=user_id).first()
        if not user:
            raise serializers.ValidationError({"detail": "Utilisateur invalide."})

        serializer.save(owner=user)


class RequestViewSet(viewsets.ViewSet):

    def get_object(self, pk):
        try:
            return Request.objects.get(pk=pk)
        except Request.DoesNotExist:
            return None

    def update(self, request, pk=None):
        instance = self.get_object(pk)
        if instance is None:
            return Response({"detail": "Demande non trouvée."},
                            status=status.HTTP_404_NOT_FOUND)

        allowed_fields = ["title", "description", "type"]
        update_data = {f: request.data[f] for f in allowed_fields if f in request.data}

        if not update_data:
            return Response(
                {"detail": "Aucun champ valide à mettre à jour."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = RequestSerializer(instance,
                                       data=update_data,
                                       partial=True)

        if not serializer.is_valid():
            return Response(serializer.errors,
                            status=status.HTTP_400_BAD_REQUEST)

        serializer.save()
        return Response(RequestListSerializer(instance).data,
                        status=status.HTTP_200_OK)

    def change_status(self, request, pk=None):
        instance = self.get_object(pk)
        if instance is None:
            return Response({"detail": "Demande non trouvée."},
                            status=status.HTTP_404_NOT_FOUND)

        role = (request.headers.get("X-ROLE") or
                request.query_params.get("role") or
                "UTILISATEUR").upper()

        if role != "GESTIONNAIRE":
            return Response(
                {"detail": "Changement de statut réservé au gestionnaire."},
                status=status.HTTP_403_FORBIDDEN
            )

        user_id = request.headers.get("X-USER-ID") or \
                  request.query_params.get("user_id")

        if not user_id:
            return Response(
                {"detail": "X-USER-ID requis pour l'historique."},
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = RequestStatusChangeSerializer(data=request.data)
        if not serializer.is_valid():
            return Response(serializer.errors,
                            status=status.HTTP_400_BAD_REQUEST)

        new_status = serializer.validated_data["status"]
        comment = serializer.validated_data.get("comment", "")
        old_status = instance.status

        if new_status == old_status:
            return Response(
                {"detail": "Le nouveau statut doit être différent de l'ancien."},
                status=status.HTTP_400_BAD_REQUEST
            )

        RS = Request.RequestStatus

        allowed_transitions = {
            RS.BROUILLON: {RS.SOUMISE, RS.ANNULEE},
            RS.SOUMISE:   {RS.EN_COURS, RS.ANNULEE},
            RS.EN_COURS:  {RS.APPROUVEE, RS.REJETEE, RS.ANNULEE},
            RS.APPROUVEE: set(),
            RS.REJETEE:   set(),
            RS.ANNULEE:   set(),
        }

        if new_status not in allowed_transitions.get(old_status, set()):
            return Response(
                {"detail": f"Transition interdite : {old_status} -> {new_status}."},
                status=status.HTTP_400_BAD_REQUEST
            )

        instance.status = new_status
        instance.save()

        user = User.objects.filter(id=user_id).first()
        if not user:
            return Response(
                {"detail": "Utilisateur invalide (X-USER-ID)."},
                status=status.HTTP_400_BAD_REQUEST
            )

        Historique.objects.create(
            demande=instance,
            user=user,
            ancien_statut=old_status,
            nouveau_statut=new_status,
            commentaire=comment,
        )

        if comment:
            Commentaire.objects.create(
                demande=instance,
                user=user,
                contenu=comment,
                )

        return Response(RequestSerializer(instance).data,
                status=status.HTTP_200_OK)


from rest_framework.generics import RetrieveAPIView
from rest_framework.permissions import AllowAny
from apps.requests.models import Request
from .serializers import RequestSerializer


class RequestDetailView(RetrieveAPIView):
    queryset = Request.objects.all()
    serializer_class = RequestSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):
        role = (self.request.headers.get("X-ROLE") or "").upper()
        user_id = self.request.headers.get("X-USER-ID")

        qs = Request.objects.all()

        if role == "GESTIONNAIRE":
            return qs

        if user_id:
            return qs.filter(owner_id=user_id)

        return qs.none()