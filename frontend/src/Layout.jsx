import { useNavigate } from "react-router-dom";
import "./Layout.css";
import { clearAuthSession, getCurrentUser } from "./utils/auth";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const currentUser = getCurrentUser();
  const firstName =
    currentUser?.first_name ||
    currentUser?.prenom ||
    currentUser?.nom ||
    "";

  const handleLogout = async () => {
    try {
      // Notifier le serveur du logout (pour effacer les cookies)
      await fetch("http://localhost:8000/api/auth/logout/", {
        method: "POST",
        credentials: "include",
      }).catch(() => {
        // Ignorer les erreurs réseau, le logout local continue
      });
    } finally {
      // Effacer les données utilisateur du localStorage
      clearAuthSession();
      navigate("/login");
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
  <div className="app-brand">UQO-REQUESTS</div>

  <div className="app-header-right">
    <div className="app-user">{firstName ? `Bonjour ${firstName}` : ""}</div>

    <button className="app-logout" onClick={handleLogout}>
      Se déconnecter
    </button>
  </div>
</header>


      <main className="app-content">{children}</main>

      <footer className="app-footer">
        Contactez-nous : <a href="mailto:contactus@uqo.ca">contactus@uqo.ca</a>
      </footer>
    </div>
  );
}
