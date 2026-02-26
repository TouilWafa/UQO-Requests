from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),

    # Auth / Users
    path("api/", include("apps.users.urls")),

    # Autres apps
    path("api/requests/", include("apps.requests.urls")),
]