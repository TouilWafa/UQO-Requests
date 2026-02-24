from rest_framework import serializers
from apps.requests.models import Request
from apps.history.models import Historique
from apps.comments.models import Commentaire


class RequestListSerializer(serializers.ModelSerializer):
    owner = serializers.StringRelatedField(read_only=True)
    """Sérialiseur pour responses GET (list) - lecture seulement"""

    class Meta:
        model = Request
        fields = ["id", "title", "description", "type", "status", "created_at", "updated_at", "owner"]
        read_only_fields = fields


class HistoriqueEventSerializer(serializers.ModelSerializer):
    type = serializers.SerializerMethodField()
    date = serializers.DateTimeField(source="date_changement")
    acteur = serializers.SerializerMethodField()
    details = serializers.SerializerMethodField()

    class Meta:
        model = Historique
        fields = ["type", "date", "acteur", "details", "commentaire"]

    def get_type(self, obj):
        return "Changement de statut"

    def get_acteur(self, obj):
        return getattr(obj.user, "email", None) or str(obj.user)

    def get_details(self, obj):
        base = f"{obj.ancien_statut} -> {obj.nouveau_statut}"
        if obj.commentaire:
            return f"{base} — {obj.commentaire}"
        return base

class CommentaireSerializer(serializers.ModelSerializer):
    auteur = serializers.SerializerMethodField()
    date = serializers.DateTimeField(source="date_de_creation")
    texte = serializers.CharField(source="contenu")

    class Meta:
        model = Commentaire
        fields = ["id", "auteur", "date", "texte"]

    def get_auteur(self, obj):
        return getattr(obj.user, "email", None) or str(obj.user)


class RequestSerializer(serializers.ModelSerializer):
    owner = serializers.StringRelatedField(read_only=True)
    historique = serializers.SerializerMethodField()
    commentaires = serializers.SerializerMethodField()

    class Meta:
        model = Request
        fields = ["id", "title", "description", "type", "status", "created_at", "updated_at", "owner", "historique","commentaires"]
        read_only_fields = ["id", "status", "created_at", "updated_at", "owner", "historique","commentaires"]

    def validate_title(self, value):
        if value is None:
            raise serializers.ValidationError("Le titre est obligatoire.")

        stripped_title = str(value).strip()
        if not stripped_title:
            raise serializers.ValidationError("Le titre ne peut pas être vide.")

        if len(stripped_title) < 3:
            raise serializers.ValidationError("Le titre doit contenir au moins 3 caractères.")

        return stripped_title

    def validate_description(self, value):
        if not value or not str(value).strip():
            raise serializers.ValidationError("La description ne peut pas être vide.")
        return str(value).strip()

    def validate_type(self, value):
        if value is None:
            raise serializers.ValidationError("Le type est obligatoire.")

        valid_types = [choice[0] for choice in Request.RequestType.choices]
        if value not in valid_types:
            raise serializers.ValidationError(f"Le type doit être parmi: {', '.join(valid_types)}")

        return value

    def get_historique(self, obj):
        qs = Historique.objects.filter(demande=obj).order_by("-date_changement")
        return HistoriqueEventSerializer(qs, many=True).data
    
    def get_commentaires(self, obj):  
        qs = Commentaire.objects.filter(demande=obj).order_by("-date_de_creation")
        return CommentaireSerializer(qs, many=True).data


class RequestStatusChangeSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Request.RequestStatus.choices)
    comment = serializers.CharField(required=False, allow_blank=True, max_length=2000)