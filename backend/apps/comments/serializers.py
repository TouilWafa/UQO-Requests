from rest_framework import serializers
from apps.comments.models import Commentaire


class CommentaireSerializer(serializers.ModelSerializer):
    auteur = serializers.SerializerMethodField()
    date   = serializers.DateTimeField(source="date_de_creation", read_only=True)
    texte  = serializers.CharField(source="contenu")

    class Meta:
        model  = Commentaire
        fields = ["id", "auteur", "date", "texte"]
        read_only_fields = ["id", "auteur", "date"]

    def get_auteur(self, obj):
        return getattr(obj.user, "email", None) or str(obj.user)

    def validate_texte(self, value):
        contenu = str(value).strip()
        if not contenu:
            raise serializers.ValidationError(
                "Le commentaire ne peut pas être vide."
            )
        if len(contenu) < 1:
            raise serializers.ValidationError(
                "Le commentaire doit contenir au moins 1 caractère."
            )
        if len(contenu) > 1000:
            raise serializers.ValidationError(
                "Le commentaire ne peut pas dépasser 2000 caractères."
            )
        return contenu