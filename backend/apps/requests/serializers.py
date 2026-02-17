from rest_framework import serializers
from apps.requests.models import Request

class RequestListSerializer(serializers.ModelSerializer):
    class Meta:
        model = Request
        fields = ["id", "title", "type", "status", "created_at", "updated_at"]
