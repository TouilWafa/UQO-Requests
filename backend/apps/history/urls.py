from django.urls import path

from .views import RequestHistoryView

urlpatterns = [
    path(
        "requests/<int:request_id>/history/",
        RequestHistoryView.as_view(),
        name="request-history",
    ),
]