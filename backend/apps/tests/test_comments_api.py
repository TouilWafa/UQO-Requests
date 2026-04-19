from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.comments.models import Commentaire
from apps.history.models import Historique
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
        self.other_request = Request.objects.create(
            title="Deuxieme demande",
            description="Une autre demande pour verifier le rattachement.",
            type=Request.RequestType.AUTRE,
            owner=self.owner,
        )
        self.url = reverse("request-comments", kwargs={"request_id": self.request_item.id})

    def test_owner_can_add_comment(self):
        self.client.force_authenticate(self.owner)

        response = self.client.post(self.url, {"texte": "Suivi de ma demande."}, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Commentaire.objects.count(), 1)
        comment = Commentaire.objects.first()
        self.assertEqual(comment.contenu, "Suivi de ma demande.")
        self.assertEqual(comment.demande, self.request_item)
        self.assertEqual(comment.user, self.owner)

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

    def test_owner_only_sees_comments_for_requested_item(self):
        Commentaire.objects.create(
            demande=self.request_item,
            user=self.owner,
            contenu="Commentaire de la bonne demande",
        )
        Commentaire.objects.create(
            demande=self.other_request,
            user=self.owner,
            contenu="Commentaire d'une autre demande",
        )
        self.client.force_authenticate(self.owner)

        response = self.client.get(self.url)

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(response.data[0]["texte"], "Commentaire de la bonne demande")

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
        self.assertIn("error", response.data)
        self.assertIn("texte", response.data["error"]["details"])

    def test_comment_longer_than_1000_characters_is_rejected(self):
        self.client.force_authenticate(self.owner)
        payload = {"texte": "a" * 1001}

        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn("error", response.data)
        self.assertIn("texte", response.data["error"]["details"])

    def test_comment_with_1000_characters_is_accepted(self):
        self.client.force_authenticate(self.owner)
        payload = {"texte": "a" * 1000}

        response = self.client.post(self.url, payload, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(Commentaire.objects.count(), 1)

    def test_add_comment_creates_history_entry(self):
        self.client.force_authenticate(self.owner)

        response = self.client.post(self.url, {"texte": "Trace dans l'historique."}, format="json")

        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        history_entry = Historique.objects.get(
            demande=self.request_item,
            event_type=Historique.EventType.COMMENTAIRE,
        )
        self.assertEqual(history_entry.user, self.owner)
        self.assertEqual(history_entry.commentaire, "Trace dans l'historique.")
