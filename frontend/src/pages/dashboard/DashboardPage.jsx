import { Link, useNavigate } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import CreateRequest from "../../components/CreateRequest";
import { listRequests } from "../../api/requests"; 
import { clearAuthSession } from "../../utils/auth";
import "./Dashboard.css";

function statusUI(statut) {
  const s = (statut || "").toLowerCase();

  if (s.includes("soumis")) return { dot: "#16a34a" };
  if (s.includes("validation")) return { dot: "#f59e0b" };
  if (s.includes("brouillon")) return { dot: "#94a3b8" };
  if (s.includes("approuv") || s.includes("rejet")) return { dot: "rgb(237, 12, 12)" };
  return { dot: "#94a3b8" };
}

const countByStatus = (items, keyword) =>
  items.filter((x) => (x.statut || "").toLowerCase().includes(keyword)).length;

export default function Dashboard() {
  const [showForm, setShowForm] = useState(false);
  const navigate = useNavigate();

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("tous");

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser) {
    window.location.href = "/login";
    return null;
  }

  const isManager = String(currentUser.role || "").toUpperCase() === "GESTIONNAIRE";

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  //  LOAD from backend
  useEffect(() => {
    let alive = true;

    (async () => {
      try {
        setLoading(true);
        setLoadError("");


        const data = await listRequests({ role: isManager ? "GESTIONNAIRE" : "UTILISATEUR" });

        if (!alive) return;
        setRequests(data);
      } catch (e) {
        if (!alive) return;
        setLoadError(e?.message || "Erreur lors du chargement.");
        setRequests([]);
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [isManager]);

  const normalize = (v) => (v || "").toString().trim().toLowerCase();

  const matchesQuery = (r) => {
    const needle = normalize(q);
    if (!needle) return true;

    return (
      normalize(r.id).includes(needle) ||
      normalize(r.titre).includes(needle) ||
      normalize(r.type).includes(needle) ||
      normalize(r.statut).includes(needle) ||
      (isManager && normalize(r.requester).includes(needle))
    );
  };

  const matchesStatus = (r) => {
    const s = normalize(r.statut);
    if (statusFilter === "tous") return true;
    if (statusFilter === "ouvert") return !s.includes("clotur");
    if (statusFilter === "cloture") return s.includes("clotur");
    if (statusFilter === "brouillon") return s.includes("brouillon");
    return true;
  };

  const visibleRequestsBase = requests;

  const visibleRequests = isManager
    ? visibleRequestsBase.filter((r) => !normalize(r.statut).includes("brouillon"))
    : visibleRequestsBase;

  const tableRequests = visibleRequests.filter((r) => matchesQuery(r) && matchesStatus(r));

  const soumises = countByStatus(visibleRequests, "soumis");
  const enValidation = countByStatus(visibleRequests, "validation");
  const cloturees = countByStatus(visibleRequests, "rejet") + countByStatus(visibleRequests, "approuv");
  const brouillons = countByStatus(visibleRequests, "brouillon");
  const demandesATraiter = soumises + enValidation;
  const demandesTraitees = cloturees;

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

  // When CreateRequest succeeds: update list immediately
  const handleCreated = (created) => {
    setRequests((prev) => [created, ...prev]);
    setShowForm(false);
  };

  return (
    <div className="u3-page">
      <div className="u3-container">
        <div className="u3-header">
          <h1 className="u3-title">
            {isManager ? "Tableau de bord – Gestionnaire" : "Tableau de bord"}
          </h1>
        </div>
      </div>

      <div className="u3-pageContent">
        <div className="u3-layout">
          <section className="u3-mainCol">
            {!isManager && (
              <div className="u3-innerCard">
                <div
                  className="u3-toolbar"
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    cursor: "pointer",
                  }}
                  onClick={() => setShowForm(!showForm)}
                >
                  <div style={{ display: "flex", alignItems: "center" }}>
                    <span style={{ marginRight: "10px", color: "var(--accent)", fontSize: "16px" }}>
                      {showForm ? "▼" : "▶"}
                    </span>
                    <div className="u3-statLabel" style={{ margin: 0 }}>
                      Créer une nouvelle demande
                    </div>
                  </div>
                  <div className="u3-meta" style={{ color: "var(--muted)" }}>
                    {showForm ? "Cliquez pour masquer" : "Cliquez pour développer"}
                  </div>
                </div>

                <div
                  style={{
                    maxHeight: showForm ? "1000px" : "0",
                    overflow: "hidden",
                    transition: "max-height 0.3s ease-in-out",
                  }}
                >
                  {showForm && <CreateRequest onCreated={handleCreated} />}
                </div>
              </div>
            )}

            <div className="u3-sectionHead">
              <div className="u3-sectionTitle">
                {isManager ? "Toutes les demandes" : "Mes demandes"}
              </div>
            </div>

            <div className="u3-kpiRow">
              {isManager ? (
                <>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">Demandes à traiter</div>
                    <div className="u3-statValue closed">{demandesATraiter}</div>
                  </div>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">Demandes traitées</div>
                    <div className="u3-statValue success">{demandesTraitees}</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">Soumises</div>
                    <div className="u3-statValue success">{soumises}</div>
                  </div>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">En validation</div>
                    <div className="u3-statValue warn">{enValidation}</div>
                  </div>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">Brouillons</div>
                    <div className="u3-statValue muted">{brouillons}</div>
                  </div>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">Clôturées</div>
                    <div className="u3-statValue closed">{cloturees}</div>
                  </div>
                </>
              )}
            </div>

            <div className="u3-filterBar">
              <input
                className="u3-search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Rechercher"
              />
            </div>

            {/* Optional controlled load error */}
            {loadError && (
              <div
                role="alert"
                style={{
                  padding: "12px 16px",
                  marginBottom: "16px",
                  borderRadius: "8px",
                  backgroundColor: "#f8d7da",
                  color: "#721c24",
                  border: "1px solid #f5c6cb",
                  fontSize: "0.95rem",
                }}
              >
                {loadError}
              </div>
            )}

            <div className="u3-innerCard u3-tableWrap">
              <table className="u3-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    {isManager && <th>Demandeur</th>}
                    <th>Titre</th>
                    <th>Type</th>
                    <th>Statut</th>
                    <th>Date création</th>
                    <th>Dernière modification</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={isManager ? 8 : 7} style={{ padding: "24px", textAlign: "center", color: "var(--muted)" }}>
                        Chargement…
                      </td>
                    </tr>
                  ) : tableRequests.length === 0 ? (
                    <tr>
                      <td
                        colSpan={isManager ? 8 : 7}
                        style={{ padding: "24px", textAlign: "center", color: "var(--muted)" }}
                      >
                        <div style={{ fontWeight: 600, marginBottom: 6 }}>
                          Aucune demande à afficher
                        </div>
                        <div style={{ fontSize: 14 }}>
                          {isManager ? "Il n’y a actuellement aucune demande." : "Vous n’avez aucune demande."}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    tableRequests.map((req) => {
                      const { dot } = statusUI(req.statut);

                      return (
                        <tr key={req.id}>
                          <td className="u3-id">{req.id}</td>

                          {isManager && (
                            <td>
                              <div>{req.requester || "—"}</div>
                            </td>
                          )}

                          <td>{req.titre}</td>
                          <td>{req.type}</td>
                          <td>
                            <span className="u3-chip">
                              <span className="u3-dot" style={{ background: dot }} />
                              {req.statut}
                            </span>
                          </td>
                          <td>{req.dateCreation}</td>
                          <td>{req.dateMaj}</td>
                          <td>
                            <Link className="u3-link" to={`/demandes/${req.id}`}>
                              Voir détails
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}