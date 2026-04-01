from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class UserProfileApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            email="profil@example.com",
            password="TestPass123!",
            matricule="MAT-PROFIL",
            first_name="Jean",
            last_name="Dupont",
        )
        self.manager = User.objects.create_user(
            email="gestionnaire@example.com",
            password="TestPass123!",
            matricule="MAT-GEST",
            first_name="Marie",
            role="GESTIONNAIRE",
        )

    def test_profile_endpoint_returns_current_user(self):
        self.client.force_authenticate(self.user)

        response = self.client.get(reverse("user-profile"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data["email"], self.user.email)

    def test_profile_endpoint_allows_patch(self):
        self.client.force_authenticate(self.user)

        response = self.client.patch(reverse("user-profile"), {"full_name": "Jean Michel Dupont"}, format="json")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.user.refresh_from_db()
        self.assertEqual(self.user.first_name, "Jean")
        self.assertEqual(self.user.last_name, "Michel Dupont")

    def test_user_list_is_reserved_to_manager(self):
        self.client.force_authenticate(self.manager)

        response = self.client.get(reverse("user-list"))

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertGreaterEqual(len(response.data), 2)

    def test_user_list_rejects_standard_user(self):
        self.client.force_authenticate(self.user)

        response = self.client.get(reverse("user-list"))

        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_profile_requires_authentication(self):
        response = self.client.get(reverse("user-profile"))

        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
