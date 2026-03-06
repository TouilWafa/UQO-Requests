export const CURRENT_USER_KEY = "currentUser";

/**
 * Sauvegarde les informations utilisateur en localStorage.
 * Les tokens JWT sont stockés dans des cookies HttpOnly (gérés par le serveur).
 */
export function saveAuthSession({ user }) {
  if (user) localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
}

/**
 * Efface les informations utilisateur du localStorage.
 * Les cookies HttpOnly sont automatiquement supprimés par le serveur lors du logout.
 */
export function clearAuthSession() {
  localStorage.removeItem(CURRENT_USER_KEY);
}

/**
 * Récupère les informations utilisateur actuelles.
 */
export function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem(CURRENT_USER_KEY) || "null");
  } catch {
    return null;
  }
}

/**
 * Vérifie si un utilisateur est authentifié.
 * Basé sur la présence des données utilisateur en localStorage.
 */
export function isAuthenticated() {
  return getCurrentUser() !== null;
}
