import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";

import "./RequestDetailPage.css";
import { apiGet, apiPatch, apiPost } from "../../api/apiClient.js";
import { adaptRequest } from "../../api/requests";
import { ErrorAlert } from "../../components/common/ErrorAlert.jsx";

const normalizeText = (value = "") =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const normalizeStatusClass = (status = "") => normalizeText(status).replace(/\s+/g, "-");

const formatDate = (iso) => {
  if (!iso) return "N/A";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export default function RequestDetailPage() {
  const { id } = useParams();
  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch {
      return null;
    }
  }, []);

  const isManager = ["GESTIONNAIRE", "ADMIN"].includes(String(currentUser?.role || "").toUpperCase());

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");
  const [commentText, setCommentText] = useState("");
  const [commentSaving, setCommentSaving] = useState(false);
  const [statusSaving, setStatusSaving] = useState(false);
  const [nextStatus, setNextStatus] = useState("");
  const [statusComment, setStatusComment] = useState("");

  const STATUS_STEPS = ["Brouillon", "Soumise", "En cours", "Cloturee"];
  const STATUS_OPTIONS = [
    { value: "EN_COURS", label: "En cours" },
    { value: "APPROUVEE", label: "Approuvee" },
    { value: "REJETEE", label: "Rejetee" },
    { value: "ANNULEE", label: "Annulee" },
  ];
  const STATUS_LABEL_MAP = {
    BROUILLON: "Brouillon",
    SOUMISE: "Soumise",
    EN_COURS: "En cours",
    APPROUVEE: "Approuvee",
    REJETEE: "Rejetee",
    ANNULEE: "Annulee",
    ...Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s.label])),
  };

  useEffect(() => {
    let alive = true;

    (async () => {
      setLoading(true);
      setErrMsg("");
      const result = await apiGet(`/api/requests/${id}/`);

      if (!alive) return;

      if (result.error) {
        setErrMsg(result.error);
        setRequest(null);
      } else {
        setRequest(adaptRequest(result.data));
      }

      setLoading(false);
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  if (!currentUser) {
    window.location.href = "/login";
    return null;
  }

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="request-detail-container">
          <h1 className="page-title">Details de la demande</h1>
          <div className="card empty-state-card">
            <p>Chargement...</p>
            <Link className="btn primary" to="/dashboard">
              Retour a la liste
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (errMsg || !request) {
    return (
      <div className="page-wrapper">
        <div className="request-detail-container">
          <h1 className="page-title">Details de la demande</h1>
          <ErrorAlert message={errMsg} onDismiss={() => setErrMsg("")} />
          <div className="card empty-state-card">
            <p>Impossible de trouver la demande #{id}.</p>
            <Link className="btn primary" to="/dashboard">
              Retour a la liste
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusValue = String(request.statut || "").toUpperCase();
  const statusLabel = STATUS_LABEL_MAP[statusValue] || request.statut || "Statut inconnu";
  const timelineLabel =
    statusValue === "APPROUVEE" || statusValue === "REJETEE" || statusValue === "ANNULEE"
      ? "Cloturee"
      : STATUS_LABEL_MAP[statusValue] || statusLabel;

  const currentIndex = STATUS_STEPS.findIndex((step) => normalizeText(step) === normalizeText(timelineLabel));
  const timelineStatusClass = `timeline-${normalizeStatusClass(timelineLabel || "")}`;
  const canEdit = !isManager && statusValue === "SOUMISE";

  const getStepState = (stepIndex) => {
    if (currentIndex === -1) return "pending";
    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "current";
    return "pending";
  };

  return (
    <div className="page-wrapper">
      <div className="request-detail-container">
        <header className="request-header">
          <div>
            <p className="request-id">Demande #{request.id}</p>
            <h1 className="request-title">{request.titre || "Sans titre"}</h1>
            <p className="request-subtitle">{request.type ? `Type : ${request.type}` : ""}</p>
          </div>

          <div className={`status-pill status-${normalizeStatusClass(statusLabel)}`}>{statusLabel}</div>
        </header>

        <ErrorAlert message={errMsg} onDismiss={() => setErrMsg("")} />

        <section className={`card timeline-card ${timelineStatusClass}`}>
          <h2 className="section-title">Statut de la demande</h2>

          <div className="timeline">
            {STATUS_STEPS.map((step, index) => {
              const state = getStepState(index);
              return (
                <div key={step} className={`timeline-step ${state}`}>
                  <div className="timeline-dot-wrapper">
                    <span className="timeline-dot" />
                    {index < STATUS_STEPS.length - 1 && <span className="timeline-line" />}
                  </div>
                  <span className="timeline-label">{step}</span>
                </div>
              );
            })}
          </div>
        </section>

        <div className="grid-2">
          <section className="card">
            <h2 className="section-title">Informations generales</h2>

            <dl className="meta-list">
              {isManager && (
                <div className="meta-row">
                  <dt>Demandeur</dt>
                  <dd>{request.requester || request.requesterEmail || "N/A"}</dd>
                </div>
              )}

              <div className="meta-row">
                <dt>Type</dt>
                <dd>{request.type || "N/A"}</dd>
              </div>

              <div className="meta-row">
                <dt>Date de creation</dt>
                <dd>{formatDate(request.dateCreation)}</dd>
              </div>

              <div className="meta-row">
                <dt>Derniere mise a jour</dt>
                <dd>{formatDate(request.dateMaj)}</dd>
              </div>
            </dl>
          </section>

          <section className="card">
            <h2 className="section-title">Details de la demande</h2>
            <p className="description">{request.description || "Aucune description fournie."}</p>
          </section>
        </div>

        <div className="grid-2">
          <section className="card">
            <h2 className="section-title">Commentaires</h2>

            {Array.isArray(request.commentaires) && request.commentaires.length > 0 ? (
              <ul className="comments-list">
                {request.commentaires.map((comment, index) => (
                  <li key={comment.id || index} className="comment-item">
                    <div className="comment-header">
                      <span className="comment-author">{comment.auteur || comment.author || "Utilisateur"}</span>
                      {comment.date ? <span className="comment-date">{formatDate(comment.date)}</span> : null}
                    </div>

                    <p className="comment-body">{comment.texte || comment.text || ""}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Aucun commentaire pour le moment.</p>
            )}

            <div className="status-change-form" style={{ marginTop: "1rem" }}>
              <textarea
                className="input status-comment"
                rows={3}
                placeholder="Ajouter un commentaire de suivi"
                value={commentText}
                onChange={(event) => setCommentText(event.target.value)}
              />
              <button
                className="btn primary status-apply"
                disabled={commentSaving || !commentText.trim()}
                onClick={async () => {
                  setCommentSaving(true);
                  setErrMsg("");

                  const result = await apiPost(`/api/requests/${request.id}/comments/`, {
                    texte: commentText,
                  });

                  setCommentSaving(false);

                  if (result.error) {
                    setErrMsg(result.error);
                    return;
                  }

                  setRequest((prev) => ({
                    ...prev,
                    commentaires: [result.data, ...(prev?.commentaires || [])],
                  }));
                  setCommentText("");
                }}
              >
                {commentSaving ? "Ajout..." : "Ajouter le commentaire"}
              </button>
            </div>
          </section>

          <section className="card history-card">
            <h2 className="section-title">Historique de la demande</h2>

            {Array.isArray(request.historique) && request.historique.length > 0 ? (
              <ul className="history-list">
                {request.historique.map((event, index) => (
                  <li key={index} className="history-item">
                    <div className="history-marker" />
                    <div className="history-content">
                      <div className="history-header">
                        <span className="history-type">{event.type}</span>
                        <span className="history-date">{formatDate(event.date)}</span>
                      </div>
                      <p className="history-actor">{event.acteur}</p>
                      <p className="history-details">{event.details}</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Aucun historique disponible pour cette demande.</p>
            )}
          </section>
        </div>

        {isManager && (
          <section className="card status-change-card">
            <h2 className="section-title">Changer le statut</h2>

            <div className="status-change-form">
              <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="status-select">
                <option value="">-- Choisir --</option>
                {STATUS_OPTIONS.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>

              <input
                className="input status-comment"
                placeholder="Commentaire (optionnel)"
                value={statusComment}
                onChange={(e) => setStatusComment(e.target.value)}
              />

              <button
                className="btn primary status-apply"
                disabled={statusSaving || !nextStatus}
                onClick={async () => {
                  setStatusSaving(true);
                  setErrMsg("");

                  const result = await apiPatch(`/api/requests/${request.id}/status/`, {
                    status: nextStatus,
                    comment: statusComment,
                  });

                  setStatusSaving(false);

                  if (result.error) {
                    setErrMsg(result.error);
                  } else {
                    setRequest(adaptRequest(result.data));
                    setStatusComment("");
                    setNextStatus("");
                  }
                }}
              >
                Appliquer
              </button>
            </div>
          </section>
        )}

        <div className="footer-actions">
          {canEdit && (
            <Link className="btn primary" to={`/demandes/${request.id}/modifier`}>
              Modifier la demande
            </Link>
          )}
          <Link className="btn secondary" to={isManager ? "/gestion/demandes" : "/dashboard"}>
            Retour a la liste
          </Link>
        </div>
      </div>
    </div>
  );
}
