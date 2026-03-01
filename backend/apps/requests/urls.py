from django.urls import path
from .views import RequestListView, RequestViewSet, RequestDetailView

urlpatterns = [
    # Dashboard list + create 
    path("", RequestListView.as_view(), name="request-list"),
    # Detail page needs GET
    path("<int:pk>/", RequestDetailView.as_view(), name="request-detail"),
    path("<int:pk>/edit/", RequestViewSet.as_view({"put": "update"}), name="request-edit"),
    path("<int:pk>/status/", RequestViewSet.as_view({"patch": "change_status"}), name="request-status"),
]