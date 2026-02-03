import { useNavigate } from "react-router-dom";
import "./Layout.css";

export default function Layout({ children }) {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    navigate("/");
  };

  return (
    <div className="app-shell">
      <header className="app-header">

        <div className="app-user">{currentUser?.nom || ""}</div>

        <button className="app-logout" onClick={handleLogout}>
          Se déconnecter
        </button>
      </header>

      <main className="app-content">{children}</main>

      <footer className="app-footer">
        Contactez-nous : <a href="mailto:contactus@uqo.ca">contactus@uqo.ca</a>
      </footer>
    </div>
  );
}
