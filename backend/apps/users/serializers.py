from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class UserProfileSerializer(serializers.ModelSerializer):
    full_name = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            "id",
            "email",
            "matricule",
            "first_name",
            "last_name",
            "full_name",
            "role",
            "statut_compte",
            "date_creation",
        ]
        read_only_fields = ["id", "email", "matricule", "role", "statut_compte", "date_creation"]

    def update(self, instance, validated_data):
        full_name = validated_data.pop("full_name", None)
        if full_name is not None:
            name_parts = [part for part in full_name.strip().split() if part]
            instance.first_name = name_parts[0] if name_parts else ""
            instance.last_name = " ".join(name_parts[1:]) if len(name_parts) > 1 else ""

        for attr in ["first_name", "last_name"]:
            if attr in validated_data:
                setattr(instance, attr, validated_data[attr].strip())

        instance.save()
        return instance


class UserListSerializer(serializers.ModelSerializer):
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ["id", "email", "matricule", "full_name", "role", "statut_compte", "date_creation"]

    def get_full_name(self, obj):
        return f"{obj.first_name} {obj.last_name}".strip() or obj.email
