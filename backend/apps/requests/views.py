from rest_framework.generics import ListAPIView
from rest_framework import viewsets, status
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from django.shortcuts import get_object_or_404

from apps.requests.models import Request
from .serializers import RequestListSerializer, RequestSerializer


class RequestListView(ListAPIView):
    """
    Vue pour lister les demandes (GET /api/requests/)
    """
    serializer_class = RequestListSerializer
    permission_classes = [AllowAny]  # temporaire, l'authentification viendra plus tard (S2)

    def get_queryset(self):
        """
        Filtrage temporaire basé sur les en-têtes X-ROLE et X-USER-ID.
        À remplacer par la vraie authentification JWT dans S2/S3.
        """
        # TEMPORAIRE:
        role = (self.request.headers.get("X-ROLE") or self.request.query_params.get("role") or "USER").upper()
        user_id = self.request.headers.get("X-USER-ID") or self.request.query_params.get("user_id")

        qs = Request.objects.all().order_by("-created_at")

        if role == "MANAGER":
            return qs

        if user_id:
            return qs.filter(owner_id=user_id)

        # Si on ne sait pas qui est le user on ne renvoie rien 
        return qs.none()


class RequestViewSet(viewsets.ViewSet):
    """
    ViewSet pour les opérations CRUD sur les demandes.
    
    IMPORTANT: GET est géré par RequestListView (séparé pour l'instant)
    """
    
    def get_serializer_class(self):
        """Retourne le sérialiseur approprié selon l'action."""
        return RequestSerializer

    def get_object(self, pk):
        """
        Récupère une demande par son ID/retourne 404.
        """
        try:
            return Request.objects.get(pk=pk)
        except Request.DoesNotExist:
            return None

    def update(self, request, pk=None):
        """

        Met à jour une demande existante.
        Retourne les codes 200, 400, 404.

        """
        #404
        instance = self.get_object(pk)
        if instance is None:
            return Response(
                {"detail": "Demande non trouvée."},
                status=status.HTTP_404_NOT_FOUND
            )

        allowed_fields = ['title', 'type']
        update_data = {}
        
        for field in allowed_fields:
            if field in request.data:
                update_data[field] = request.data[field]
        #400
        if not update_data:
            return Response(
                {
                    "detail": "Aucun champ valide à mettre à jour.",
                    "allowed_fields": allowed_fields
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer = RequestSerializer(
            instance,
            data=update_data,
            partial=True,
            context={'request': request}
        )

        #validation et erreur 400
        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer.save()
        response_serializer = RequestListSerializer(instance)
        #200 implicite
        return Response(response_serializer.data)
