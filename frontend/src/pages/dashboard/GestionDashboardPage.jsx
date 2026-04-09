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

const STATUS_FILTERS = ["Tous", "Soumise", "En cours", "Approuvée", "Rejetée"];

export default function GestionDashboardPage() {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [q,            setQ]            = useState("");
  const [statusFilter, setStatusFilter] = useState("Tous");
  const [requests,     setRequests]     = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [loadError,    setLoadError]    = useState("");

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
      normalize(r.statut).includes(needle) ||
      normalize(r.requester).includes(needle)
    );
  };

  const matchesFilter = (r) =>
    statusFilter === "Tous" || r.statut === statusFilter;

  const tableRequests = requests.filter((r) => matchesQuery(r) && matchesFilter(r));

  const count      = (label) => requests.filter((r) => r.statut === label).length;
  const soumises   = count("Soumise");
  const enCours    = count("En cours");
  const approuvees = count("Approuvée");
  const rejetees   = count("Rejetée");
  const cloturees  = approuvees + rejetees;
  const aTraiter   = soumises + enCours;

  const handleLogout = async () => {
    try { await apiPost("/api/auth/logout/", {}).catch(() => {}); }
    finally { logout(); navigate("/login"); }
  };

  return (
    <div className="u3-page">
      <div className="u3-container">
        <div className="u3-header">
          <h1 className="u3-title">Tableau de bord - Gestionnaire</h1>
        </div>
      </div>

      <div className="u3-pageContent">
        <div className="u3-layout">
          <section className="u3-mainCol">

            {/* KPIs */}
            <div className="u3-kpiRow">
              <div className="u3-kpiCard">
                <div className="u3-statLabel">À traiter</div>
                <div className="u3-statValue urgent">{aTraiter}</div>
              </div>
              <div className="u3-kpiCard">
                <div className="u3-statLabel">Soumises</div>
                <div className="u3-statValue warn">{soumises}</div>
              </div>
              <div className="u3-kpiCard">
                <div className="u3-statLabel">En cours</div>
                <div className="u3-statValue info">{enCours}</div>
              </div>
              <div className="u3-kpiCard">
                <div className="u3-statLabel">Clôturées</div>
                <div className="u3-statValue closed">{cloturees}</div>
              </div>
            </div>

            <div className="u3-sectionHead">
              <div className="u3-sectionTitle">Toutes les demandes</div>
            </div>

            {/* Search + filter */}
            <div className="u3-filterBar">
              <div className="u3-statusFilters">
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f}
                    className={`u3-filter-btn${statusFilter === f ? " active" : ""}`}
                    onClick={() => setStatusFilter(f)}
                    type="button"
                  >
                    {f}
                  </button>
                ))}
              </div>
              <input
                className="u3-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher par titre, demandeur, statut…"
              />
            </div>

            <ErrorAlert message={loadError} onDismiss={() => setLoadError("")} />

            {/* Table */}
            <div className="u3-innerCard u3-tableWrap">
              <table className="u3-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Demandeur</th>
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
                    <tr><td colSpan={8}><Spinner /></td></tr>
                  ) : tableRequests.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="u3-empty">
                        Aucune demande ne correspond à votre recherche.
                      </td>
                    </tr>
                  ) : (
                    tableRequests.map((r) => (
                      <tr key={r.id}>
                        <td className="u3-id">{r.id}</td>
                        <td>{r.requester || "—"}</td>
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
                          <Link className="u3-link" to={`/gestion/demandes/${r.id}`}>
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