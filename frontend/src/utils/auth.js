export const CURRENT_USER_KEY = "currentUser";
export const ACCESS_TOKEN_KEY = "access_token";
export const REFRESH_TOKEN_KEY = "refresh_token";

/**
 * Sauvegarde la session JWT côté client.
 * Architecture actuelle: user + tokens persistés dans localStorage,
 * puis envoyés au backend via Authorization: Bearer <token>.
 */
export function saveAuthSession({ user, accessToken, refreshToken }) {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }

  if (accessToken) {
    localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  } else {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
  }

  if (refreshToken) {
    localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  } else {
    localStorage.removeItem(REFRESH_TOKEN_KEY);
  }
}

/**
 * Efface toute la session locale.
 */
export function clearAuthSession() {
  localStorage.removeItem(CURRENT_USER_KEY);
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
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
 * Récupère l'access token courant.
 */
export function getAccessToken() {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

/**
 * Récupère le refresh token courant.
 */
export function getRefreshToken() {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

/**
 * Hydrate la session depuis le stockage local.
 */
export function getStoredAuthSession() {
  return {
    currentUser: getCurrentUser(),
    accessToken: getAccessToken(),
    refreshToken: getRefreshToken(),
  };
}

/**
 * Vérifie si une session locale complète est présente.
 */
export function isAuthenticated() {
  return getCurrentUser() !== null && Boolean(getAccessToken());
}
