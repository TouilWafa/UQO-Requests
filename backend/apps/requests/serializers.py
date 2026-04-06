from rest_framework import serializers

from apps.requests.models import Request


class RequestListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for list views."""
    owner = serializers.StringRelatedField(read_only=True)

    class Meta:
        model  = Request
        fields = [
            "id", "title", "description", "type",
            "status", "created_at", "updated_at", "owner",
        ]
        read_only_fields = fields


class RequestSerializer(serializers.ModelSerializer):
    """Full serializer for create / detail views."""
    owner = serializers.StringRelatedField(read_only=True)

    class Meta:
        model  = Request
        fields = [
            "id", "title", "description", "type",
            "status", "created_at", "updated_at", "owner",
        ]
        read_only_fields = ["id", "status", "created_at", "updated_at", "owner"]

    def validate_title(self, value):
        if not value or not str(value).strip():
            raise serializers.ValidationError("Le titre est obligatoire.")
        stripped = str(value).strip()
        if len(stripped) < 3:
            raise serializers.ValidationError(
                "Le titre doit contenir au moins 3 caractères."
            )
        return stripped

    def validate_description(self, value):
        if not value or not str(value).strip():
            raise serializers.ValidationError("La description ne peut pas être vide.")
        return str(value).strip()

    def validate_type(self, value):
        valid = [c[0] for c in Request.RequestType.choices]
        if value not in valid:
            raise serializers.ValidationError(
                f"Le type doit être parmi : {', '.join(valid)}"
            )
        return value


class RequestStatusChangeSerializer(serializers.Serializer):
    status  = serializers.ChoiceField(choices=Request.RequestStatus.choices)
    comment = serializers.CharField(required=False, allow_blank=True, max_length=2000)