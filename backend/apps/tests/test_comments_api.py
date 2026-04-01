from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.comments.models import Commentaire
from apps.requests.models import Request

User = get_user_model()


class RequestCommentApiTests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create_user(
            email="owner@example.com",
            password="TestPass123!",
            matricule="MAT-OWNER",
            first_name="Owner",
        )
        self.manager = User.objects.create_user(
            email="manager@example.com",
            password="TestPass123!",
            matricule="MAT-MANAGER",
            first_name="Manager",
            role="GESTIONNAIRE",
        )
        self.other_user = User.objects.create_user(
            email="other@example.com",
            password="TestPass123!",
            matricule="MAT-OTHER",
            first_name="Other",
        )
        self.request_item = Request.objects.create(
            title="Besoin d'aide",
            description="Description complete de la demande.",
            type=Request.RequestType.LOGICIEL,
            owner=self.owner,
        )
        self.url = reverse("request-comments", kwargs={"request_id": self.request_item.id})

    def test_owner_can_add_comment(self):
        self.client.force_authenticate(self.owner)

        response = self.client.post(self.url, {"texte": "Suivi de ma demande."}, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Commentaire.objects.count(), 1)
        self.assertEqual(Commentaire.objects.first().contenu, "Suivi de ma demande.")

    def test_manager_can_list_comments(self):
        Commentaire.objects.create(
            demande=self.request_item,
            user=self.owner,
            contenu="Premier commentaire",
        )
        self.client.force_authenticate(self.manager)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)

    def test_unrelated_user_cannot_access_comments(self):
        self.client.force_authenticate(self.other_user)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_comment_requires_authentication(self):
        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_empty_comment_is_rejected(self):
        self.client.force_authenticate(self.owner)

        response = self.client.post(self.url, {"texte": "   "}, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("texte", response.data)
