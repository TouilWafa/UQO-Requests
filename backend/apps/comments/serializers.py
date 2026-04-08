from rest_framework import serializers
from apps.comments.models import Commentaire


class CommentaireSerializer(serializers.ModelSerializer):
    auteur       = serializers.SerializerMethodField()
    auteur_nom   = serializers.SerializerMethodField()
    auteur_role  = serializers.SerializerMethodField()
    date         = serializers.DateTimeField(source="date_de_creation", read_only=True)
    texte        = serializers.CharField(source="contenu")

    class Meta:
        model  = Commentaire
        fields = ["id", "auteur", "auteur_nom", "auteur_role", "date", "texte"]
        read_only_fields = ["id", "auteur", "auteur_nom", "auteur_role", "date"]

    def get_auteur(self, obj):
        """Email de l'auteur"""
        return getattr(obj.user, "email", None) or str(obj.user)

    def get_auteur_nom(self, obj):
        """Prénom + Nom de l'auteur, fallback sur email"""
        first = getattr(obj.user, "first_name", "") or ""
        last  = getattr(obj.user, "last_name",  "") or ""
        full  = f"{first} {last}".strip()
        return full if full else self.get_auteur(obj)

    def get_auteur_role(self, obj):
        """Rôle de l'auteur en français"""
        role = getattr(obj.user, "role", "") or ""
        labels = {
            "GESTIONNAIRE": "Gestionnaire",
            "UTILISATEUR":  "Utilisateur",
            "ADMIN":        "Administrateur",
        }
        return labels.get(str(role).upper(), role)

    def validate_texte(self, value):
        contenu = str(value).strip()
        if not contenu:
            raise serializers.ValidationError(
                "Le commentaire ne peut pas être vide."
            )
        if len(contenu) > 1000:
            raise serializers.ValidationError(
                "Le commentaire ne peut pas dépasser 1000 caractères."
            )
        return contenu