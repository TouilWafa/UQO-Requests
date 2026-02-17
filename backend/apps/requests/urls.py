from django.urls import path
from .views import RequestListView

urlpatterns = [
    path("", RequestListView.as_view(), name="request-list"),
]