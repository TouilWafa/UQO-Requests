from rest_framework import serializers

from .models import Historique

STATUS_LABELS = {
    "SOUMISE":   "Soumise",
    "EN_COURS":  "En cours",
    "APPROUVEE": "Approuvée",
    "REJETEE":   "Rejetée",
}


class HistoriqueSerializer(serializers.ModelSerializer):
    acteur  = serializers.SerializerMethodField()
    date    = serializers.DateTimeField(source="date_changement", read_only=True)
    type    = serializers.CharField(source="get_event_type_display", read_only=True)
    details = serializers.SerializerMethodField()

    class Meta:
        model  = Historique
        fields = ["id", "type", "date", "acteur", "details"]

    def get_acteur(self, obj):
        user = obj.user
        full = f"{user.first_name} {user.last_name}".strip()
        return full or user.email

    def get_details(self, obj):
        if obj.event_type == Historique.EventType.CREATION:
            label = STATUS_LABELS.get(obj.nouveau_statut, obj.nouveau_statut)
            return f"Demande créée · statut initial : {label}"
        if obj.event_type == Historique.EventType.STATUT:
            old = STATUS_LABELS.get(obj.ancien_statut, obj.ancien_statut)
            new = STATUS_LABELS.get(obj.nouveau_statut, obj.nouveau_statut)
            return f"{old} → {new}"
        if obj.event_type == Historique.EventType.COMMENTAIRE:
            preview = obj.commentaire[:80]
            if len(obj.commentaire) > 80:
                preview += "…"
            return f'"{preview}"'
        return ""