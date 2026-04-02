import { createContext, useContext, useState, useEffect } from "react";
import {
  clearAuthSession,
  getStoredAuthSession,
  isAuthenticated as hasStoredAuthSession,
  saveAuthSession,
} from "../utils/auth.js";

const AuthContext = createContext();

/**
 * AuthProvider - Gestion hybride localStorage + State
 * 
 * Architecture:
 * - State (React): Stocke l'état temps réel (currentUser, accessToken, isLoading)
 * - localStorage: Persiste entre les rechargements de page
 *   - currentUser: user data (id, email, role, etc)
 *   - access_token: JWT token pour apiClient
 *   - refresh_token: Refresh token pour renouvellement
 * 
 * Cycle de vie:
 * 1. Au montage: Hydrate depuis localStorage → State
 * 2. À chaque changement: State → localStorage (synchronisé)
 * 3. Au logout: State + localStorage effacés
 */
export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [refreshToken, setRefreshToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // 1. HYDRATION - Au montage: charger depuis localStorage
  useEffect(() => {
    const session = getStoredAuthSession();

    setCurrentUser(session.currentUser);
    setAccessToken(session.accessToken);
    setRefreshToken(session.refreshToken);
    setIsLoading(false);
  }, []);

  // 2. SYNCHRONISATION - À chaque changement d'état
  useEffect(() => {
    saveAuthSession({ user: currentUser, accessToken, refreshToken });
  }, [currentUser, accessToken, refreshToken]);

  const login = (user, access, refresh) => {
    // State + localStorage (hybride)
    setCurrentUser(user);
    setAccessToken(access);
    setRefreshToken(refresh);
  };

  const logout = () => {
    // État + localStorage
    setCurrentUser(null);
    setAccessToken(null);
    setRefreshToken(null);
    clearAuthSession();
  };

  const value = {
    currentUser,
    accessToken,
    refreshToken,
    isLoading,
    isAuthenticated: hasStoredAuthSession() || (currentUser !== null && accessToken !== null),
    login,
    logout,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook pour accéder au contexte d'authentification
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth doit être utilisé dans <AuthProvider>");
  }
  return context;
}
