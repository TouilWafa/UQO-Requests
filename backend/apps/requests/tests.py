from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from apps.requests.models import Request
from apps.users.models import User


class RequestR2Tests(APITestCase):
    def setUp(self):
        self.owner = User.objects.create(
            email="owner@example.com",
            matricule="MAT-001",
        )
        self.owner.set_password("Test1234!")
        self.owner.save()

        self.other = User.objects.create(
            email="other@example.com",
            matricule="MAT-002",
        )
        self.other.set_password("Test1234!")
        self.other.save()

        self.request_obj = Request.objects.create(
            title="Demande initiale",
            description="Description initiale",
            type=Request.RequestType.MATERIEL,
            status=Request.RequestStatus.SOUMISE,
            owner=self.owner,
        )

    def test_update_refused_for_non_owner(self):
        url = reverse("request-detail", kwargs={"pk": self.request_obj.pk})
        response = self.client.put(
            url,
            {"title": "Nouveau titre"},
            format="json",
            HTTP_X_USER_ID=str(self.other.id),
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_update_refused_if_not_submitted(self):
        self.request_obj.status = Request.RequestStatus.EN_COURS
        self.request_obj.save(update_fields=["status"])

        url = reverse("request-detail", kwargs={"pk": self.request_obj.pk})
        response = self.client.put(
            url,
            {"title": "Nouveau titre"},
            format="json",
            HTTP_X_USER_ID=str(self.owner.id),
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertEqual(
            response.data.get("detail"),
            "Modification interdite : demande en traitement",
        )

    def test_delete_allowed_for_owner_when_submitted(self):
        url = reverse("request-detail", kwargs={"pk": self.request_obj.pk})
        response = self.client.delete(url, HTTP_X_USER_ID=str(self.owner.id))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(Request.objects.filter(pk=self.request_obj.pk).exists())

    def test_delete_refused_if_not_submitted(self):
        self.request_obj.status = Request.RequestStatus.EN_COURS
        self.request_obj.save(update_fields=["status"])

        url = reverse("request-detail", kwargs={"pk": self.request_obj.pk})
        response = self.client.delete(url, HTTP_X_USER_ID=str(self.owner.id))

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertTrue(Request.objects.filter(pk=self.request_obj.pk).exists())
