from rest_framework import serializers
from apps.requests.models import Request

class RequestListSerializer(serializers.ModelSerializer):
    """Sérialiseur pour responses GET (list/detail) - lecture seulement"""
    class Meta:
        model = Request
        fields = ["id", "title", "type", "status", "created_at", "updated_at"]
        read_only_fields = fields  


class RequestSerializer(serializers.ModelSerializer):
    """
    Sérialiseur pour les opérations POST/PUT avec les règles de validation.
    
    Règles de validation:
    - title: obligatoire, non vide, minimum 3 caractères
    - type: doit être parmi les choix autorisés du modèle
    - description: non implémenté
    """
    class Meta:
        model = Request
        fields = ["id", "title", "type", "status", "created_at", "updated_at", "owner"]
        read_only_fields = ["id", "status", "created_at", "updated_at", "owner"]

    def validate_title(self, value):
        """
        Validation de titre
        - Le titre ne peut pas etre vide
        - Le titre doit avoir minimum 3 caractères
        """
        if value is None:
            raise serializers.ValidationError("Le titre est obligatoire.")
        
        # Check if empty after stripping whitespace
        stripped_title = str(value).strip()
        if not stripped_title:
            raise serializers.ValidationError("Le titre ne peut pas être vide.")
        
        # Minimum length check
        if len(stripped_title) < 3:
            raise serializers.ValidationError(
                "Le titre doit contenir au moins 3 caractères."
            )
        
        return stripped_title

    def validate_type(self, value):
        """
        Validation de type
        - doit être parmi les choix autorisés du modèle
        - correspondance sensible a la case avec les choix du modèle
        """
        if value is None:
            raise serializers.ValidationError("Le type est obligatoire.")
        
        # Get valid choices from model
        valid_types = [choice[0] for choice in Request.RequestType.choices]
        
        if value not in valid_types:
            raise serializers.ValidationError(
                f"Le type doit être parmi: {', '.join(valid_types)}"
            )
        
        return value

    # IMPORTANT : La validation de la description serait ici SI le modele avait un champ pour la description
    # Pour ma partie (R1 + A2.1) j'imagine que c'est hors scope? Ma partie ne le mentionnait pas