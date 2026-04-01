import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

import { apiGet, apiPost } from "../../api/apiClient.js";
import { adaptRequest } from "../../api/requests";
import { ErrorAlert } from "../../components/common/ErrorAlert.jsx";
import { useAuth } from "../../contexts/AuthContext";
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
  items.filter((item) => (item.statut || "").toLowerCase().includes(keyword)).length;

export default function Dashboard() {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentUser, logout } = useAuth();

  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("tous");
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  const isManager = ["GESTIONNAIRE", "ADMIN"].includes(String(currentUser?.role || "").toUpperCase());
  const isManagerRoute = location.pathname.startsWith("/gestion");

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
        if (alive) {
          setLoading(false);
        }
      }
    })();

    return () => {
      alive = false;
    };
  }, []);

  const normalize = (value) => (value || "").toString().trim().toLowerCase();

  const matchesQuery = (requestItem) => {
    const needle = normalize(q);
    if (!needle) return true;

    return (
      normalize(requestItem.id).includes(needle) ||
      normalize(requestItem.titre).includes(needle) ||
      normalize(requestItem.type).includes(needle) ||
      normalize(requestItem.statut).includes(needle) ||
      (isManager && normalize(requestItem.requester).includes(needle))
    );
  };

  const matchesStatus = (requestItem) => {
    const status = normalize(requestItem.statut);
    if (statusFilter === "tous") return true;
    if (statusFilter === "ouvert") return !status.includes("clotur");
    if (statusFilter === "cloture") return status.includes("clotur");
    if (statusFilter === "brouillon") return status.includes("brouillon");
    return true;
  };

  const visibleRequests = isManager
    ? requests.filter((requestItem) => !normalize(requestItem.statut).includes("brouillon"))
    : requests;

  const tableRequests = visibleRequests.filter((requestItem) => matchesQuery(requestItem) && matchesStatus(requestItem));

  const soumises = countByStatus(visibleRequests, "soumis");
  const enValidation = countByStatus(visibleRequests, "validation");
  const cloturees = countByStatus(visibleRequests, "rejet") + countByStatus(visibleRequests, "approuv");
  const brouillons = countByStatus(visibleRequests, "brouillon");
  const demandesATraiter = soumises + enValidation;
  const demandesTraitees = cloturees;

  const handleLogout = async () => {
    try {
      await apiPost("/api/auth/logout/", {}).catch(() => {});
    } finally {
      logout();
      navigate("/login");
    }
  };

  return (
    <div className="u3-page">
      <div className="u3-container">
        <div className="u3-header">
          <h1 className="u3-title">
            {isManagerRoute ? "Parcours gestionnaire" : isManager ? "Tableau de bord - Gestionnaire" : "Tableau de bord"}
          </h1>
        </div>
      </div>

      <div className="u3-pageContent">
        <div className="u3-layout">
          <section className="u3-mainCol">
            {!isManager && (
              <div className="u3-innerCard">
                <div className="u3-toolbar" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div className="u3-statLabel" style={{ margin: 0 }}>
                    Creer une nouvelle demande
                  </div>
                  <Link className="u3-link" to="/demandes/nouvelle">
                    Ouvrir le formulaire
                  </Link>
                </div>
              </div>
            )}

            <div className="u3-sectionHead">
              <div className="u3-sectionTitle">{isManager ? "Toutes les demandes" : "Mes demandes"}</div>
            </div>

            <div className="u3-kpiRow">
              {isManager ? (
                <>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">Demandes a traiter</div>
                    <div className="u3-statValue closed">{demandesATraiter}</div>
                  </div>
                  <div className="u3-kpiCard">
                    <div className="u3-statLabel">Demandes traitees</div>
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
                    <div className="u3-statLabel">Cloturees</div>
                    <div className="u3-statValue closed">{cloturees}</div>
                  </div>
                </>
              )}
            </div>

            <div className="u3-filterBar">
              <input className="u3-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Rechercher" />
            </div>

            <ErrorAlert message={loadError} onDismiss={() => setLoadError("")} />

            <div className="u3-innerCard u3-tableWrap">
              <table className="u3-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    {isManager && <th>Demandeur</th>}
                    <th>Titre</th>
                    <th>Type</th>
                    <th>Statut</th>
                    <th>Date creation</th>
                    <th>Derniere modification</th>
                    <th>Action</th>
                  </tr>
                </thead>

                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={isManager ? 8 : 7} style={{ padding: "24px", textAlign: "center", color: "var(--muted)" }}>
                        Chargement...
                      </td>
                    </tr>
                  ) : tableRequests.length === 0 ? (
                    <tr>
                      <td colSpan={isManager ? 8 : 7} style={{ padding: "24px", textAlign: "center", color: "var(--muted)" }}>
                        <div style={{ fontWeight: 600, marginBottom: 6 }}>Aucune demande a afficher</div>
                        <div style={{ fontSize: 14 }}>
                          {isManager ? "Il n'y a actuellement aucune demande." : "Vous n'avez aucune demande."}
                        </div>
                      </td>
                    </tr>
                  ) : (
                    tableRequests.map((requestItem) => {
                      const { dot } = statusUI(requestItem.statut);

                      return (
                        <tr key={requestItem.id}>
                          <td className="u3-id">{requestItem.id}</td>
                          {isManager && <td><div>{requestItem.requester || "-"}</div></td>}
                          <td>{requestItem.titre}</td>
                          <td>{requestItem.type}</td>
                          <td>
                            <span className="u3-chip">
                              <span className="u3-dot" style={{ background: dot }} />
                              {requestItem.statut}
                            </span>
                          </td>
                          <td>{requestItem.dateCreation}</td>
                          <td>{requestItem.dateMaj}</td>
                          <td>
                            <Link className="u3-link" to={`/demandes/${requestItem.id}`}>
                              Voir details
                            </Link>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="footer-actions">
              <button className="btn secondary" onClick={handleLogout} type="button">
                Se deconnecter
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
