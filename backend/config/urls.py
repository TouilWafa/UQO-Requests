from django.contrib import admin
from django.urls import path, include

urlpatterns = [
    path("admin/", admin.site.urls),

    # Auth
    path("api/auth/",     include("apps.authentication.urls")),

    # Users
    path("api/users/",    include("apps.users.urls")),

    # Requests (CRUD + status change)
    path("api/requests/", include("apps.requests.urls")),

    # Comments  — /api/requests/<id>/comments/
    path("api/",          include("apps.comments.urls")),

    # History   — /api/requests/<id>/history/
    path("api/",          include("apps.history.urls")),
]