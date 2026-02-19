from rest_framework.generics import ListAPIView, CreateAPIView
from rest_framework.permissions import AllowAny

from apps.requests.models import Request
from .serializers import RequestListSerializer


class RequestListView(ListAPIView):
    serializer_class = RequestListSerializer
    permission_classes = [AllowAny]  # temporaire l<authentification va etre faite apres 

    def get_queryset(self):
        # TEMPORAIRE pour le issue A1 :
        role = (self.request.headers.get("X-ROLE") or self.request.query_params.get("role") or "USER").upper()
        user_id = self.request.headers.get("X-USER-ID") or self.request.query_params.get("user_id")

        qs = Request.objects.all().order_by("-created_at")


        if role == "MANAGER":
            return qs

        if user_id:
            return qs.filter(owner_id=user_id)

        # Si on ne sait pas qui est le user on ne renvoie rien 
        return qs.none()
    

class RequestCreateView(CreateAPIView):
    serializer_class=RequestListSerializer
    permission_classes=[AllowAny]

    def perform_create(self, serializer):
        user_id=self.request.headers.get("X-USER-ID") or self.request.query_params.get("user_id")
        if user_id:
            serializer.save(owner_id=user_id)
        else:
            serializer.save()
