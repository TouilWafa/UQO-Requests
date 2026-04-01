from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

from apps.comments.models import Commentaire
from apps.history.models import Historique
from apps.requests.models import Request

User = get_user_model()


def mk_user(email, matricule, role):
    user = User(
        email=email,
        matricule=matricule,
        role=role,
        statut_compte="actif",
        is_active=True,
    )
    user.set_password("MotDePasse/1234")
    user.save()
    return user


class RequestStatusTests(APITestCase):
    def setUp(self):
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
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "EN_COURS", "comment": "Start"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)

        req.refresh_from_db()
        self.assertEqual(req.status, "EN_COURS")
        self.assertEqual(Historique.objects.count(), 1)
        self.assertEqual(Commentaire.objects.count(), 1)
        self.assertEqual(Commentaire.objects.first().contenu, "Start")

    def test_user_cannot_change_status(self):
        req = self.create_request_soumise()
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "EN_COURS"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(Historique.objects.count(), 0)

    def test_transition_matrix_blocks_invalid(self):
        req = self.create_request_soumise()
        self.client.force_authenticate(user=self.manager)

        first_response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "EN_COURS"},
            format="json",
        )
        self.assertEqual(first_response.status_code, status.HTTP_200_OK)

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "SOUMISE"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertEqual(Historique.objects.count(), 1)

    def test_same_status_is_rejected(self):
        req = self.create_request_soumise()
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "SOUMISE"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_status_change_requires_authentication(self):
        req = self.create_request_soumise()

        response = self.client.patch(
            f"/api/requests/{req.id}/status/",
            {"status": "EN_COURS"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class RequestUpdateTests(APITestCase):
    def setUp(self):
        self.owner = mk_user(
            email="owner@test.com",
            matricule="MAT-OWNER-001",
            role="UTILISATEUR",
        )
        self.other_user = mk_user(
            email="other@test.com",
            matricule="MAT-OTHER-001",
            role="UTILISATEUR",
        )
        self.manager = mk_user(
            email="manager-update@test.com",
            matricule="MAT-MGR-UPDATE",
            role="GESTIONNAIRE",
        )

    def create_request(self, status_value="SOUMISE"):
        return Request.objects.create(
            title="Titre initial",
            description="Description initiale",
            type="LOGICIEL",
            owner=self.owner,
            status=status_value,
        )

    def test_owner_can_update_soumise_request(self):
        req = self.create_request(status_value="SOUMISE")
        self.client.force_authenticate(user=self.owner)

        response = self.client.put(
            f"/api/requests/{req.id}/edit/",
            {
                "title": "Titre modifie",
                "description": "Description modifiee pour le test",
                "type": "AUTRE",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        req.refresh_from_db()
        self.assertEqual(req.title, "Titre modifie")
        self.assertEqual(req.type, "AUTRE")

    def test_owner_cannot_update_request_if_not_soumise(self):
        req = self.create_request(status_value="EN_COURS")
        self.client.force_authenticate(user=self.owner)

        response = self.client.put(
            f"/api/requests/{req.id}/edit/",
            {
                "title": "Titre modifie",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_other_user_cannot_update_foreign_request(self):
        req = self.create_request(status_value="SOUMISE")
        self.client.force_authenticate(user=self.other_user)

        response = self.client.put(
            f"/api/requests/{req.id}/edit/",
            {
                "title": "Titre pirate",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_manager_can_update_request(self):
        req = self.create_request(status_value="EN_COURS")
        self.client.force_authenticate(user=self.manager)

        response = self.client.put(
            f"/api/requests/{req.id}/edit/",
            {
                "description": "Correction faite par gestionnaire",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        req.refresh_from_db()
        self.assertEqual(req.description, "Correction faite par gestionnaire")


class RequestListAndDetailTests(APITestCase):
    def setUp(self):
        self.owner = mk_user(
            email="list-owner@test.com",
            matricule="MAT-LIST-OWNER",
            role="UTILISATEUR",
        )
        self.other_user = mk_user(
            email="list-other@test.com",
            matricule="MAT-LIST-OTHER",
            role="UTILISATEUR",
        )
        self.manager = mk_user(
            email="list-manager@test.com",
            matricule="MAT-LIST-MANAGER",
            role="GESTIONNAIRE",
        )

        self.owner_request = Request.objects.create(
            title="Demande owner",
            description="Description owner",
            type="LOGICIEL",
            owner=self.owner,
            status="SOUMISE",
        )
        self.other_request = Request.objects.create(
            title="Demande autre",
            description="Description autre",
            type="MATERIEL",
            owner=self.other_user,
            status="EN_COURS",
        )

    def test_user_list_returns_only_owned_requests(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.get("/api/requests/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["id"], self.owner_request.id)

    def test_manager_list_returns_all_requests(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.get("/api/requests/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 2)

    def test_owner_can_access_owned_request_detail(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.get(f"/api/requests/{self.owner_request.id}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["id"], self.owner_request.id)

    def test_user_cannot_access_foreign_request_detail(self):
        self.client.force_authenticate(user=self.owner)

        response = self.client.get(f"/api/requests/{self.other_request.id}/")

        self.assertEqual(response.status_code, status.HTTP_404_NOT_FOUND)

    def test_manager_can_access_any_request_detail(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.get(f"/api/requests/{self.other_request.id}/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["id"], self.other_request.id)

    def test_list_requires_authentication(self):
        response = self.client.get("/api/requests/")

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)


class RequestCreateTests(APITestCase):
    def setUp(self):
        self.user = mk_user(
            email="create-user@test.com",
            matricule="MAT-CREATE-USER",
            role="UTILISATEUR",
        )

    def test_authenticated_user_can_create_request(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            "/api/requests/",
            {
                "title": "Nouvelle demande",
                "description": "Description assez longue pour etre valide.",
                "type": "LOGICIEL",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Request.objects.count(), 1)
        self.assertEqual(Request.objects.first().owner, self.user)
        self.assertEqual(Request.objects.first().status, "SOUMISE")

    def test_create_request_rejects_invalid_type(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            "/api/requests/",
            {
                "title": "Titre valide",
                "description": "Description assez longue pour etre valide.",
                "type": "INVALIDE",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("type", response.data)

    def test_create_request_rejects_blank_title(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            "/api/requests/",
            {
                "title": "   ",
                "description": "Description assez longue pour etre valide.",
                "type": "AUTRE",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("title", response.data)

    def test_create_request_requires_authentication(self):
        response = self.client.post(
            "/api/requests/",
            {
                "title": "Nouvelle demande",
                "description": "Description assez longue pour etre valide.",
                "type": "LOGICIEL",
            },
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
