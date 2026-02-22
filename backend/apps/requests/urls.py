from django.urls import path
from .views import RequestListView, RequestCreateView

urlpatterns = [
    path("", RequestListView.as_view(), name="request-list"),
    path("create/", RequestCreateView.as_view(), name="request-create"),
]
