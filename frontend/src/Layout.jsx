import { Link, useNavigate } from "react-router-dom";

import "./Layout.css";
import { useAuth } from "./contexts/AuthContext";
import { apiPost } from "./api/apiClient";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();
  const firstName =
    currentUser?.first_name ||
    currentUser?.prenom ||
    currentUser?.nom ||
    "";

  const handleLogout = async () => {
    try {
      await apiPost("/api/auth/logout/", {}).catch(() => {});
    } finally {
      logout();
      navigate("/login");
    }
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div className="app-brand">UQO-REQUESTS</div>

        <div className="app-header-right">
          <div className="app-user">{firstName ? `Bonjour ${firstName}` : ""}</div>
          <Link className="app-nav-link" to="/profil">
            Profil
          </Link>
          <button className="app-logout" onClick={handleLogout}>
            Se deconnecter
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
