from rest_framework.generics import ListAPIView, CreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.exceptions import PermissionDenied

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
            
class RequestDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = RequestListSerializer
    permission_classes = [AllowAny]
    queryset = Request.objects.all()

    def _current_user_id(self):
        return self.request.headers.get("X-USER-ID") or self.request.query_params.get("user_id")

    def _check_owner(self, obj):
        user_id = self._current_user_id()
        if not user_id or str(obj.owner_id) != str(user_id):
            raise PermissionDenied("Vous ne pouvez modifier que vos propres demandes")

    def _check_submitted_for_mutation(self, obj):
        if obj.status != Request.RequestStatus.SOUMISE:
            raise PermissionDenied("Modification interdite : demande en traitement")
    def update(self, request, *args, **kwargs):
        obj = self.get_object()
        self._check_owner(obj)
        self._check_submitted_for_mutation(obj)
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        obj = self.get_object()
        self._check_owner(obj)
        self._check_submitted_for_mutation(obj)
        return super().partial_update(request, *args, **kwargs)

    def perform_update(self, serializer):
        obj = self.get_object()
        self._check_owner(obj)
        self._check_submitted_for_mutation(obj)
        serializer.save()

    def perform_destroy(self, instance):
        self._check_owner(instance)
        self._check_submitted_for_mutation(instance)
        instance.delete()
