import "./home.css";
import logo from './LOGO.png';
export default function Home() {
  return (
    <div className="page-wrapper">
      <div className="home-container">
        <div className="hero">
          <h1 className="page-title">Bienvenue sur Debug Squad</h1>
          <img src={logo} alt="Debug Squad Logo" className="hero-logo" />
          <p className="hero-subtitle">
            Projet INF1743.
          </p>
          <div className="status-pill status-active"></div>
        </div>

        <div className="stats-grid">
          <div className="card">
            <div className="stat-number">12</div>
            <div className="stat-label">Demandes actives</div>
          </div>
          <div className="card">
            <div className="stat-number">89%</div>
            <div className="stat-label">Taux d'approbation</div>
          </div>
          <div className="card">
            <div className="stat-number">3j</div>
            <div className="stat-label">Délai moyen</div>
          </div>
        </div>

        {/* AUTH SEULEMENT */}
        <div className="action-buttons">
          <button
            className="btn primary"
            onClick={() => (window.location.href = "/inscription")}
          >
            S'inscrire
          </button>
          <button
            className="btn secondary"
            onClick={() => (window.location.href = "/login")}
          >
            Se connecter
          </button>
        </div>
      </div>
    </div>
  );
}
