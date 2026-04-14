from rest_framework.views import exception_handler
from rest_framework.exceptions import NotAuthenticated, AuthenticationFailed
from rest_framework.response import Response
from rest_framework import status


def standardized_error_response(status_code, message, details=None):
    return Response(
        {
            "success": False,
            "error": {
                "code": status_code,
                "message": message,
                "details": details,
            },
        },
        status=status_code,
    )

def custom_exception_handler(exc, context):
    """
    Standardise toutes les réponses d'erreur de l'API pour F4.
    
    Format de sortie:
    {
        "success": false,
        "error": {
            "code": 400,
            "message": "Message compréhensible",
            "details": {...}
        }
    }
    """
    # reponse par defaut de DRF
    response = exception_handler(exc, context)
    
    # cas pre-existant d'erreur d'authentification (401)
    if isinstance(exc, (NotAuthenticated, AuthenticationFailed)):
        return standardized_error_response(
            status.HTTP_401_UNAUTHORIZED,
            "Authentification requise. Veuillez vous connecter.",
            None,
        )
    
    # format standardise pour autres erreurs
    if response is not None:
        message = "Une erreur est survenue."
        
        if response.data:
            if isinstance(response.data, dict):
                # Handle {"detail": "..."}
                if "detail" in response.data:
                    message = str(response.data["detail"])
                # Handle {"non_field_errors": ["..."]}
                elif "non_field_errors" in response.data:
                    errors = response.data["non_field_errors"]
                    message = str(errors[0]) if errors else message
                else:
                    # erreurs de validation de champ
                    first_key = next(iter(response.data))
                    first_error = response.data[first_key]
                    if isinstance(first_error, list):
                        message = f"{first_key}: {first_error[0]}"
                    else:
                        message = f"{first_key}: {first_error}"
            elif isinstance(response.data, list):
                message = str(response.data[0]) if response.data else message
            else:
                message = str(response.data)
        
        # erreurs communes
        if message == "Une erreur est survenue.":
            if response.status_code == status.HTTP_403_FORBIDDEN:
                message = "Accès refusé. Vous n'avez pas les permissions nécessaires."
            elif response.status_code == status.HTTP_404_NOT_FOUND:
                message = "Ressource non trouvée."
        
        standardized_response = {
            "success": False,
            "error": {
                "code": response.status_code,
                "message": message,
                "details": response.data if isinstance(response.data, dict) else None
            }
        }
        response.data = standardized_response
    
    return response