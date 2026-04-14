from django.test import TestCase
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient
from rest_framework import status

from apps.requests.models import Request

User = get_user_model()

class SecurityTestCase(TestCase):
    "Tests de securite pour F4. Acces non autorises et permissions"
    
    def setUp(self):
        self.client = APIClient()
        
        # utilisateurs test
        self.user = User.objects.create_user(
            email="user@test.com",
            password="testpass123",
            matricule="MAT-SEC-USER-001",
            role="UTILISATEUR"
        )
        self.manager = User.objects.create_user(
            email="manager@test.com",
            password="testpass123",
            matricule="MAT-SEC-MANAGER-001",
            role="GESTIONNAIRE"
        )
        self.admin = User.objects.create_user(
            email="admin@test.com",
            password="testpass123",
            matricule="MAT-SEC-ADMIN-001",
            role="ADMIN"
        )
        
        # Create a request owned by user
        self.request = Request.objects.create(
            title="Test Request",
            description="Test Description",
            type="AUTRE",
            owner=self.user,
            status=Request.RequestStatus.SOUMISE
        )
    
    def test_acces_non_auth(self):
        "test d'user non auth recevant un 401"""
        response = self.client.get("/api/requests/")
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertFalse(response.data["success"])
        self.assertEqual(response.data["error"]["code"], 401)
        
    def test_user_mod_status(self):
        "test d'utilisateur simple essayant de changer le statut"
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            f"/api/requests/{self.request.id}/status/",
            {"status": "EN_COURS"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertFalse(response.data["success"])
        self.assertIn("gestionnaire", response.data["error"]["message"].lower())
        
    def test_manager_mod_status(self):
        "test de gestionnaire changeant de statut"
        self.client.force_authenticate(user=self.manager)
        response = self.client.patch(
            f"/api/requests/{self.request.id}/status/",
            {"status": "EN_COURS"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
    def test_user_access_liste(self):
        "test pour voir si un utilisateur peut voir la liste d'utilisateurs"
        self.client.force_authenticate(user=self.user)
        response = self.client.get("/api/users/")
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        
    def test_gestionnaire_access_liste(self):
        "test pour voir si le gestionnaire peut voir la liste d'utilisateurs"
        self.client.force_authenticate(user=self.manager)
        response = self.client.get("/api/users/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
    def test_user_mod_requests(self):
        "test de modification de requetes d'autres utilisateurs"
        other_user = User.objects.create_user(
            email="other@test.com",
            password="testpass123",
            matricule="MAT-SEC-OTHER-001",
            role="UTILISATEUR"
        )
        self.client.force_authenticate(user=other_user)
        response = self.client.put(
            f"/api/requests/{self.request.id}/edit/",
            {"title": "Hacked"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        
    def test_erreur_response_format(self):
        "Test pour format standardise d'erreur"
        self.client.force_authenticate(user=self.user)
        response = self.client.patch(
            f"/api/requests/{self.request.id}/status/",
            {"status": "EN_COURS"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)
        self.assertIn("success", response.data)
        self.assertFalse(response.data["success"])
        self.assertIn("error", response.data)
        self.assertIn("code", response.data["error"])
        self.assertIn("message", response.data["error"])