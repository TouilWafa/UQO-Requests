from rest_framework.generics import ListAPIView, CreateAPIView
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
        role = (self.request.headers.get("X-ROLE") or self.request.query_params.get("role") or "USER").upper()
        user_id = self.request.headers.get("X-USER-ID") or self.request.query_params.get("user_id")

        qs = Request.objects.all().order_by("-created_at")

        if role == "MANAGER":
            return qs

        if user_id:
            return qs.filter(owner_id=user_id)

        return qs.none()


class RequestCreateView(CreateAPIView):
    """
    Vue pour créer une demande (POST /api/requests/create/)
    """
    serializer_class = RequestSerializer
    permission_classes = [AllowAny]

    def perform_create(self, serializer):
        user_id = self.request.headers.get("X-USER-ID") or self.request.query_params.get("user_id")
        if user_id:
            serializer.save(owner_id=user_id)
        else:
            serializer.save()


class RequestViewSet(viewsets.ViewSet):
    """
    ViewSet pour PUT /api/requests/{id}/
    Met à jour une demande existante (title, description, type)
    """
    
    def get_serializer_class(self):
        return RequestSerializer

    def get_object(self, pk):
        try:
            return Request.objects.get(pk=pk)
        except Request.DoesNotExist:
            return None

    def update(self, request, pk=None):
        """
        Met à jour une demande existante.
        Retourne les codes 200, 400, 404.
        """
        # 404 - Demande non trouvée
        instance = self.get_object(pk)
        if instance is None:
            return Response(
                {"detail": "Demande non trouvée."},
                status=status.HTTP_404_NOT_FOUND
            )

        allowed_fields = ['title', 'description', 'type']
        update_data = {}
        
        for field in allowed_fields:
            if field in request.data:
                update_data[field] = request.data[field]

        # 400 - Aucun champ valide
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

        if not serializer.is_valid():
            return Response(
                serializer.errors,
                status=status.HTTP_400_BAD_REQUEST
            )

        serializer.save()
        response_serializer = RequestListSerializer(instance)
        return Response(response_serializer.data)