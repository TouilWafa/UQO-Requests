import { Link } from "react-router-dom";
import "./home.css";
import logo from "./logo.png";

export default function Home() {
  return (
    <div className="home-page">

      {/* ── Top bar ── */}
      <header className="home-topbar">
        <span className="home-brand">UQO-REQUESTS</span>
        <div className="home-topbar-actions">
          <Link to="/login" className="home-btn-ghost">Se connecter</Link>
          <Link to="/inscription" className="home-btn-solid">S'inscrire</Link>
        </div>
      </header>

      {/* ── Hero ── */}
      <main className="home-main">
        <section className="home-hero">
          <img src={logo} alt="UQO Requests" className="home-logo" />
          <h1 className="home-title">Gérez vos demandes<br />en un seul endroit</h1>
          <p className="home-subtitle">
            Soumettez, suivez et obtenez des réponses à vos demandes administratives
          </p>
          <div className="home-hero-actions">
            <Link to="/inscription" className="home-btn-solid home-btn-lg">Créer un compte</Link>
            <Link to="/login" className="home-btn-outline home-btn-lg">Se connecter</Link>
          </div>
          <p className="home-project-tag">Projet INF1743 · Groupe 8</p>
        </section>

        {/* ── Stats ── */}
        <section className="home-stats">
          <div className="home-stat">
            <span className="home-stat-number">+550</span>
            <span className="home-stat-label">demandes traitées</span>
          </div>
          <div className="home-stat-divider" />
          <div className="home-stat">
            <span className="home-stat-number">95%</span>
            <span className="home-stat-label">taux d'approbation</span>
          </div>
          <div className="home-stat-divider" />
          <div className="home-stat">
            <span className="home-stat-number">3j</span>
            <span className="home-stat-label">délai moyen de traitement</span>
          </div>
        </section>

        {/* ── Feature cards ── */}
        <section className="home-features">
          <div className="home-feature-card">
            <div className="home-feature-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
              </svg>
            </div>
            <h3 className="home-feature-title">Soumission rapide</h3>
            <p className="home-feature-text">Remplissez et soumettez vos demandes en quelques clics, depuis n'importe quel appareil.</p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
              </svg>
            </div>
            <h3 className="home-feature-title">Suivi en temps réel</h3>
            <p className="home-feature-text">Consultez l'état de vos demandes à tout moment et recevez des mises à jour instantanées.</p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
                <circle cx="9" cy="7" r="4"/>
                <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
                <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
              </svg>
            </div>
            <h3 className="home-feature-title">Gestion centralisée</h3>
            <p className="home-feature-text">Les gestionnaires traitent toutes les demandes depuis un tableau de bord unique et clair.</p>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="home-footer">
        Contactez-nous : <a href="mailto:contactus@uqo.ca">contactus@uqo.ca</a>
      </footer>

    </div>
  );
}