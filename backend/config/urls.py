from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),

    # Auth (registration + login)
    path("api/auth/", include("apps.authentication.urls")),

    # Users (profile, etc.)
    path("api/users/", include("apps.users.urls")),

    # Autres apps
    path("api/requests/", include("apps.requests.urls")),
    path("api/", include("apps.comments.urls")),
]
