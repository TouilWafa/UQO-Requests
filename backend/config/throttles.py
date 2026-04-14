from rest_framework.throttling import AnonRateThrottle


class LoginRateThrottle(AnonRateThrottle):
    """
    Throttle personnalisé pour le endpoint de connexion.
    Limite les tentatives de login à 5 requêtes par minute par adresse IP.
    Cela protège contre les attaques par force brute sur les mots de passe.
    Le taux est configurable dans settings.py sous REST_FRAMEWORK["DEFAULT_THROTTLE_RATES"]["login"].
    """
    scope = "login"
