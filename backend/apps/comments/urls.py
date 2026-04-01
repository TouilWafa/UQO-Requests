from django.urls import path
from .views import RequestCommentListCreateView

urlpatterns = [
    path("requests/<int:request_id>/comments/", RequestCommentListCreateView.as_view(), name="request-comments"),
]
