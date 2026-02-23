from django.urls import path
from .views import RequestListView, RequestCreateView, RequestViewSet

urlpatterns = [
    path("", RequestListView.as_view(), name="request-list"),
    path("create/", RequestCreateView.as_view(), name="request-create"),
    path("<int:pk>/", RequestViewSet.as_view({'put': 'update'}), name="request-detail"),
]