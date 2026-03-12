/**
 * Helper pour les appels API avec gestion d'erreurs centralisée
 */
import { handleApiResponse, ApiError, isAuthError } from "../utils/errorHandler.js";

const API_BASE = import.meta.env?.VITE_API_BASE_URL || "http://localhost:8000";

const ACCESS_TOKEN_KEY = "access_token";

/**
 * Effectue une requête API avec gestion d'erreur centralisée
 * Ajoute le token JWT au header Authorization
 * @param {string} endpoint - URL de l'endpoint (ex: "/api/requests/")
 * @param {object} options - Options fetch
 * @returns {Promise<{data, error, status}>}
 */
export async function apiFetch(endpoint, options = {}) {
  const url = `${API_BASE}${endpoint}`;
  
  // Récupérer le token depuis localStorage
  const token = localStorage.getItem(ACCESS_TOKEN_KEY);
  
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  };
  
  // Ajouter le token au header Authorization
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }
  
  try {
    const response = await fetch(url, {
      ...options,
      headers,
    });

    const result = await handleApiResponse(response);

    // Si 401: l'utilisateur doit se reconnecter
    if (isAuthError(response.status)) {
      // Effacer le token du localStorage
      localStorage.removeItem(ACCESS_TOKEN_KEY);
      localStorage.removeItem("refresh_token");
      localStorage.removeItem("currentUser");
      // Déclencher redirection login
      window.dispatchEvent(new CustomEvent("auth:logout", { detail: result.error }));
    }

    return result;
  } catch (err) {
    return {
      status: 0,
      data: {},
      error: "Erreur réseau. Vérifiez votre connexion.",
    };
  }
}

/**
 * GET - Récupère les données
 */
export async function apiGet(endpoint) {
  return apiFetch(endpoint, {
    method: "GET",
  });
}

/**
 * POST - Crée une ressource
 */
export async function apiPost(endpoint, body) {
  return apiFetch(endpoint, {
    method: "POST",
    body: JSON.stringify(body),
  });
}

/**
 * PUT - Remplace une ressource
 */
export async function apiPut(endpoint, body) {
  return apiFetch(endpoint, {
    method: "PUT",
    body: JSON.stringify(body),
  });
}

/**
 * PATCH - Modifie partiellement une ressource
 */
export async function apiPatch(endpoint, body) {
  return apiFetch(endpoint, {
    method: "PATCH",
    body: JSON.stringify(body),
  });
}

/**
 * DELETE - Supprime une ressource
 */
export async function apiDelete(endpoint) {
  return apiFetch(endpoint, {
    method: "DELETE",
  });
}
