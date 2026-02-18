from django.urls import path
from .views import RequestListView, RequestViewSet

urlpatterns = [
    path("", RequestListView.as_view(), name="request-list"),

    path("<int:pk>/", RequestViewSet.as_view({'put': 'update'}), name="request-detail"),
]