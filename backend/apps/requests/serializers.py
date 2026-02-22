from rest_framework import serializers
from apps.requests.models import Request

#on veut savoir qui a fait la demande, donc on affiche son email au lieu de son ID
owner=serializers.StringRelatedField(read_only=True)


class RequestListSerializer(serializers.ModelSerializer):
    """Sérialiseur pour responses GET (list/detail) - lecture seulement"""
    class Meta:
        model = Request
        fields = ["id", "title","description", "type", "status", "created_at", "updated_at"]
        #On interdit à l"utilsateur de ne pas modifier ces champs
        read_only_fields=["id","status","created_at","updated_at"]

