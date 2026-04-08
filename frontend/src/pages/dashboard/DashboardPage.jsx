import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { apiGet, apiPost } from "../../api/apiClient.js";
import { adaptRequest } from "../../api/requests";
import { ErrorAlert } from "../../components/common/ErrorAlert.jsx";
import Spinner from "../../components/common/Spinner.jsx";
import { useAuth } from "../../contexts/AuthContext";
import "./Dashboard.css";

const STATUS_CHIP_CLASS = {
  "Soumise":   "u3-chip u3-chip-soumise",
  "En cours":  "u3-chip u3-chip-en-cours",
  "Approuvée": "u3-chip u3-chip-approuvee",
  "Rejetée":   "u3-chip u3-chip-rejetee",
};

const STATUS_DOT_CLASS = {
  "Soumise":   "u3-dot u3-dot-soumise",
  "En cours":  "u3-dot u3-dot-en-cours",
  "Approuvée": "u3-dot u3-dot-approuvee",
  "Rejetée":   "u3-dot u3-dot-rejetee",
};

export default function DashboardPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [q,         setQ]         = useState("");
  const [requests,  setRequests]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        setLoading(true);
        setLoadError("");
        const result = await apiGet("/api/requests/");
        if (!alive) return;
        if (result.error) {
          setLoadError(result.error);
          setRequests([]);
        } else {
          setRequests(result.data.map(adaptRequest));
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => { alive = false; };
  }, []);

  const normalize    = (v) => (v || "").toString().trim().toLowerCase();
  const matchesQuery = (r) => {
    const needle = normalize(q);
    if (!needle) return true;
    return (
      normalize(r.id).includes(needle) ||
      normalize(r.titre).includes(needle) ||
      normalize(r.type).includes(needle) ||
      normalize(r.statut).includes(needle)
    );
  };

  const tableRequests = requests.filter(matchesQuery);
  const count         = (label) => requests.filter((r) => r.statut === label).length;
  const soumises      = count("Soumise");
  const enCours       = count("En cours");
  const approuvees    = count("Approuvée");
  const rejetees      = count("Rejetée");
  const cloturees     = approuvees + rejetees;

  const handleLogout = async () => {
    try { await apiPost("/api/auth/logout/", {}).catch(() => {}); }
    finally { logout(); navigate("/login"); }
  };

  return (
    <div className="u3-page">
      <div className="u3-container">
        <div className="u3-header">
          <h1 className="u3-title">Tableau de bord</h1>
        </div>
      </div>

      <div className="u3-pageContent">
        <div className="u3-layout">
          <section className="u3-mainCol">

            {/* ── CTA ── */}
            <div className="u3-toolbar">
              <div className="u3-toolbar-left">
                <div className="u3-toolbar-icon">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19"/>
                    <line x1="5" y1="12" x2="19" y2="12"/>
                  </svg>
                </div>
                <div className="u3-toolbar-text">
                  <p className="u3-toolbar-title">Soumettre une demande</p>
                  <p className="u3-toolbar-desc">Soumettez une demande administrative en quelques clics.</p>
                </div>
              </div>
              <Link className="u3-btn-primary" to="/demandes/nouvelle">
                + Nouvelle demande
              </Link>
            </div>

            {/* ── KPIs ── */}
            <div className="u3-kpiRow">
              <div className="u3-kpiCard">
                <div className="u3-statLabel">Soumises</div>
                <div className="u3-statValue warn">{soumises}</div>
              </div>
              <div className="u3-kpiCard">
                <div className="u3-statLabel">En cours</div>
                <div className="u3-statValue info">{enCours}</div>
              </div>
              <div className="u3-kpiCard">
                <div className="u3-statLabel">Approuvées</div>
                <div className="u3-statValue success">{approuvees}</div>
              </div>
              <div className="u3-kpiCard">
                <div className="u3-statLabel">Clôturées</div>
                <div className="u3-statValue closed">{cloturees}</div>
              </div>
            </div>

            <div className="u3-sectionHead">
              <div className="u3-sectionTitle">Mes demandes</div>
            </div>

            <div className="u3-filterBar">
              <input
                className="u3-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher par titre, type, statut…"
              />
            </div>

            <ErrorAlert message={loadError} onDismiss={() => setLoadError("")} />

            <div className="u3-innerCard u3-tableWrap">
              <table className="u3-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Titre</th>
                    <th>Type</th>
                    <th>Statut</th>
                    <th>Créée le</th>
                    <th>Modifiée le</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr><td colSpan={7}><Spinner /></td></tr>
                  ) : tableRequests.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="u3-empty">
                        Vous n'avez aucune demande pour le moment.
                      </td>
                    </tr>
                  ) : (
                    tableRequests.map((r) => (
                      <tr key={r.id}>
                        <td className="u3-id">{r.id}</td>
                        <td className="u3-title-cell">{r.titre}</td>
                        <td>{r.type}</td>
                        <td>
                          <span className={STATUS_CHIP_CLASS[r.statut] || "u3-chip"}>
                            <span className={STATUS_DOT_CLASS[r.statut] || "u3-dot"} />
                            {r.statut}
                          </span>
                        </td>
                        <td>{r.dateCreation}</td>
                        <td>{r.dateMaj}</td>
                        <td>
                          <Link className="u3-link" to={`/demandes/${r.id}`}>
                            Voir détails
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            <div className="footer-actions">
              <button className="btn secondary" onClick={handleLogout} type="button">
                Se déconnecter
              </button>
            </div>

          </section>
        </div>
      </div>
    </div>
  );
}