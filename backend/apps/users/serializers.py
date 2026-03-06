from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


# RegisterSerializer et LoginSerializer ont été déplacés vers apps.auth.serializers
# Cette app peut contenir des serializers pour des endpoints de profil (e.g., UserProfileSerializer)
