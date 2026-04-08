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

  const initials = (() => {
    const first = currentUser?.first_name || "";
    const last  = currentUser?.last_name  || "";
    if (first && last) return `${first[0]}${last[0]}`.toUpperCase();
    if (first)         return first[0].toUpperCase();
    if (currentUser?.email) return currentUser.email[0].toUpperCase();
    return "?";
  })();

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

          <button className="app-logout" onClick={handleLogout}>
            Se déconnecter
          </button>

          <Link className="app-avatar" to="/profil" title="Mon profil">
            {initials}
          </Link>
        </div>
      </header>

      <main className="app-content">{children}</main>

      <footer className="app-footer">
        Contactez-nous :{" "}
        <a href="mailto:contactus@uqo.ca">contactus@uqo.ca</a>
      </footer>
    </div>
  );
}
