from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated

from apps.comments.models import Commentaire
from apps.comments.serializers import CommentaireSerializer
from apps.requests.models import Request


class RequestCommentListCreateView(generics.ListCreateAPIView):
    serializer_class = CommentaireSerializer
    permission_classes = [IsAuthenticated]

    def _get_request(self):
        demande = get_object_or_404(Request, pk=self.kwargs["request_id"])
        user = self.request.user

        if user.role not in ["GESTIONNAIRE", "ADMIN"] and demande.owner_id != user.id:
            raise PermissionDenied("Vous ne pouvez pas acceder aux commentaires de cette demande.")

        return demande

    def get_queryset(self):
        demande = self._get_request()
        return Commentaire.objects.filter(demande=demande).order_by("-date_de_creation")

    def perform_create(self, serializer):
        demande = self._get_request()
        serializer.save(user=self.request.user, demande=demande)
