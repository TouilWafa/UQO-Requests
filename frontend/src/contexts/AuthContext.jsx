import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext();

const CURRENT_USER_KEY = "currentUser";
const ACCESS_TOKEN_KEY = "access_token";
const REFRESH_TOKEN_KEY = "refresh_token";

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
    const storedUser = localStorage.getItem(CURRENT_USER_KEY);
    const storedAccess = localStorage.getItem(ACCESS_TOKEN_KEY);
    const storedRefresh = localStorage.getItem(REFRESH_TOKEN_KEY);
    
    if (storedUser) {
      try {
        setCurrentUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem(CURRENT_USER_KEY);
      }
    }
    
    if (storedAccess) setAccessToken(storedAccess);
    if (storedRefresh) setRefreshToken(storedRefresh);
    
    setIsLoading(false);
  }, []);

  // 2. SYNCHRONISATION - À chaque changement d'état
  useEffect(() => {
    if (currentUser) {
      localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(currentUser));
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
  }, [currentUser]);

  useEffect(() => {
    if (accessToken) {
      localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
    } else {
      localStorage.removeItem(ACCESS_TOKEN_KEY);
    }
  }, [accessToken]);

  useEffect(() => {
    if (refreshToken) {
      localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    } else {
      localStorage.removeItem(REFRESH_TOKEN_KEY);
    }
  }, [refreshToken]);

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
  };

  const value = {
    currentUser,
    accessToken,
    refreshToken,
    isLoading,
    isAuthenticated: currentUser !== null && accessToken !== null,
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
