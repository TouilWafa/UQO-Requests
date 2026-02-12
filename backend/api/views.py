from rest_framework.generics import ListAPIView
from rest_framework.permissions import IsAuthenticated
from .models import Request
from .serializers import RequestListSerializer

class RequestListView(ListAPIView):
    serializer_class = RequestListSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user

        # Si c’est un manager -> toutes les demandes
        if user.role == "MANAGER":
            return Request.objects.all().order_by("-created_at")

        # Sinon -> seulement ses demandes
        return Request.objects.filter(owner=user).order_by("-created_at")
