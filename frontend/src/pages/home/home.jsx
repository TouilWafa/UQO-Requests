import "./home.css";
import logo from './logo.png';
 
export default function Home() {
  return (
    <div className="page-wrapper">
      <div className="home-container">
        <div className="hero">
          <img src={logo} alt="UQO Requests" className="home-logo" />
          <p className="hero-subtitle">
            Projet INF1743 - Groupe 8
          </p>
          
        </div>
 
        <div className="stats-grid">
          <div className="card">
            <div className="stat-number">+550</div>
            <div className="stat-label">demandes traitées</div>
          </div>
          <div className="card">
            <div className="stat-number">95%</div>
            <div className="stat-label">Taux d'approbation</div>
          </div>
          <div className="card">
            <div className="stat-number">3j</div>
            <div className="stat-label">Délai moyen de traitement </div>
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