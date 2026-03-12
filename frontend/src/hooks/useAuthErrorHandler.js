/**
 * Hook pour gérer les erreurs d'authentification
 */
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

/**
 * Hook qui redirige vers login si une erreur 401 survient
 */
export function useAuthErrorHandler() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  useEffect(() => {
    const handleAuthLogout = (event) => {
      const message = event.detail || "Session expirée. Veuillez vous reconnecter.";
      
      // Affiche un message (optionnel)
      console.warn("Auth error:", message);
      
      // Effacer l'état + localStorage (hybride)
      logout();
      
      // Redirige vers le login
      navigate("/login", { 
        state: { errorMessage: message } 
      });
    };

    window.addEventListener("auth:logout", handleAuthLogout);
    
    return () => {
      window.removeEventListener("auth:logout", handleAuthLogout);
    };
  }, [navigate, logout]);
}
