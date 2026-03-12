/**
 * Gestionnaire centralisé des erreurs HTTP
 * Mappe les codes HTTP aux messages UI clairs
 */

/**
 * Obtient le message d'erreur approprié basé sur le code HTTP et la réponse
 * @param {number} status - Code HTTP
 * @param {object} data - Corps de la réponse
 * @returns {string} Message d'erreur à afficher à l'utilisateur
 */
export function getErrorMessage(status, data = {}) {
  switch (status) {
    case 400:
      // Validation error - retourne les détails si disponibles
      if (data?.detail) {
        return data.detail;
      }
      if (data?.errors) {
        // Extrait les erreurs du formulaire
        const errors = Object.values(data.errors)
          .flat()
          .filter(e => typeof e === 'string');
        if (errors.length > 0) {
          return errors.join(". ");
        }
      }
      return "Données invalides. Veuillez vérifier vos entrées.";

    case 401:
      // Non authentifié
      return "Session expirée. Veuillez vous reconnecter.";

    case 403:
      // Accès refusé / Rôle insuffisant
      return data?.detail || "Accès refusé. Vous n'avez pas les permissions nécessaires.";

    case 404:
      // Ressource non trouvée
      return data?.detail || "La ressource demandée n'existe pas.";

    case 500:
    case 502:
    case 503:
      // Erreur serveur
      return "Erreur serveur. Veuillez réessayer plus tard.";

    default:
      return data?.detail || "Une erreur est survenue. Veuillez réessayer.";
  }
}

/**
 * Traite la réponse d'une requête API
 * @param {Response} response - Objet Response de fetch
 * @returns {Promise<{status, data, error}>}
 */
export async function handleApiResponse(response) {
  let data = {};
  try {
    data = await response.json();
  } catch {
    // Pas de JSON dans la réponse
    data = {};
  }

  if (!response.ok) {
    return {
      status: response.status,
      data,
      error: getErrorMessage(response.status, data),
    };
  }

  return {
    status: response.status,
    data,
    error: null,
  };
}

/**
 * Classe pour gérer les erreurs avec contexte
 */
export class ApiError extends Error {
  constructor(status, message, details = {}) {
    super(message);
    this.status = status;
    this.details = details;
    this.name = "ApiError";
  }

  /**
   * Crée une ApiError à partir d'une réponse
   */
  static async fromResponse(response) {
    let data = {};
    try {
      data = await response.json();
    } catch {
      data = {};
    }

    const message = getErrorMessage(response.status, data);
    return new ApiError(response.status, message, data);
  }
}

/**
 * Vérifie si c'est une erreur d'authentification
 */
export function isAuthError(status) {
  return status === 401;
}

/**
 * Vérifie si c'est une erreur de permission
 */
export function isPermissionError(status) {
  return status === 403;
}

/**
 * Vérifie si c'est une erreur de validation
 */
export function isValidationError(status) {
  return status === 400;
}

/**
 * Vérifie si c'est une erreur de ressource non trouvée
 */
export function isNotFoundError(status) {
  return status === 404;
}
