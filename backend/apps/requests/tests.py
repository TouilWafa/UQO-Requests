from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from apps.requests.models import Request
from apps.history.models import Historique
from apps.comments.models import Commentaire

User = get_user_model()


def mk_user(email, matricule, role):
    u = User(
        email=email,
        matricule=matricule,
        role=role,
        statut_compte="actif",
        is_active=True,
    )
    u.set_password("MotDePasse/1234")
    u.save()
    return u


class RequestStatusTests(TestCase):

    def setUp(self):
        self.client = APIClient()

        self.user = mk_user(
            email="user@test.com",
            matricule="MAT-USER-001",
            role="UTILISATEUR",
        )

        self.manager = mk_user(
            email="manager@test.com",
            matricule="MAT-MGR-001",
            role="GESTIONNAIRE",
        )

    def create_request_soumise(self):
        return Request.objects.create(
            title="Test",
            description="Desc",
            type="MATERIEL",
            owner=self.user,
            status="SOUMISE",
        )

    def test_manager_can_change_status_and_history_written(self):
        req = self.create_request_soumise()

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "EN_COURS", "comment": "Start"},
            format="json",
            HTTP_X_ROLE="GESTIONNAIRE",
            HTTP_X_USER_ID=str(self.manager.id),
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        req.refresh_from_db()
        self.assertEqual(req.status, "EN_COURS")

        self.assertEqual(Historique.objects.count(), 1)
        self.assertEqual(Commentaire.objects.count(), 1)  
        self.assertEqual(Commentaire.objects.first().contenu, "Start")  

    def test_user_cannot_change_status(self):
        req = self.create_request_soumise()

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "EN_COURS"},
            format="json",
            HTTP_X_ROLE="UTILISATEUR",
            HTTP_X_USER_ID=str(self.user.id),
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(Historique.objects.count(), 0)

    def test_transition_matrix_blocks_invalid(self):
        req = self.create_request_soumise()

        self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "EN_COURS"},
            format="json",
            HTTP_X_ROLE="GESTIONNAIRE",
            HTTP_X_USER_ID=str(self.manager.id),
        )

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "SOUMISE"},
            format="json",
            HTTP_X_ROLE="GESTIONNAIRE",
            HTTP_X_USER_ID=str(self.manager.id),
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Historique.objects.count(), 1)