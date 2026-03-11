from rest_framework_simplejwt.authentication import JWTAuthentication


class CookieJWTAuthentication(JWTAuthentication):
    """
    Authentification personnalisée pour SimpleJWT.
    
    Architecture: localStorage + State (côté client)
    - Les tokens JWT sont stockés en localStorage (accessibles en JS)
    - Envoyés via header Authorization: Bearer <token>
    """

    def authenticate(self, request):
        """
        Authentifie la requête en cherchant le token JWT dans le header.
        """
        # Cherche dans le header Authorization: Bearer <token>
        header = self.get_header(request)
        if header is None:
            return None
        
        raw_token = self.get_raw_token(header)
        if raw_token is None:
            return None

        # Valider le token et récupérer l'utilisateur
        validated_token = self.get_validated_token(raw_token)
        return self.get_user(validated_token), validated_token
