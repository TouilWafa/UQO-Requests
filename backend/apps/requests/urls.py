from django.urls import path
from .views import RequestListView, RequestCreateView, RequestDetailView

urlpatterns = [
    path("", RequestListView.as_view(), name="request-list"),
    path("create/", RequestCreateView.as_view(), name="request-create"),
    path("<int:pk>/", RequestDetailView.as_view(), name="request-detail"),
]