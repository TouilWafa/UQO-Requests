from rest_framework_simplejwt.authentication import JWTAuthentication


class CookieJWTAuthentication(JWTAuthentication):
    """
    Authentication personnalisée pour SimpleJWT.
    Cherche le token d'abord dans les cookies, puis dans le header Authorization.
    Cela permet aux clients de stocker les tokens dans des cookies HttpOnly.
    """

    def authenticate(self, request):
        """
        Authentifie la requête en cherchant le token JWT.
        1. D'abord cherche dans le cookie 'access'
        2. Ensuite cherche dans le header "Authorization: Bearer <token>"
        """
        # 1. Chercher dans les cookies
        raw_token = request.COOKIES.get("access")
        
        if raw_token is None:
            # 2. Fallback sur le header Authorization (comportement par défaut)
            header = self.get_header(request)
            if header is None:
                return None
            
            raw_token = self.get_raw_token(header)
        
        if raw_token is None:
            return None

        # Valider le token et récupérer l'utilisateur
        validated_token = self.get_validated_token(raw_token)
        return self.get_user(validated_token), validated_token
