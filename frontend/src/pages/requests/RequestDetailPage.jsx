import { Link, useParams } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import "./RequestDetailPage.css";
import { apiGet, apiPatch } from "../../api/apiClient.js";
import { adaptRequest } from "../../api/requests";
import { ErrorAlert } from "../../components/common/ErrorAlert.jsx";

const normalizeText = (value = "") =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

const normalizeStatusClass = (status = "") =>
  normalizeText(status).replace(/\s+/g, "-");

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

  if (!currentUser) {
    window.location.href = "/login";
    return null;
  }

  const isManager = String(currentUser.role || "").toUpperCase() === "GESTIONNAIRE";

  const [request, setRequest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errMsg, setErrMsg] = useState("");

  const STATUS_STEPS = ["Brouillon", "Soumise", "En cours", "Cloturée"];
  const [nextStatus, setNextStatus] = useState("");
  const [statusComment, setStatusComment] = useState("");
  const [statusSaving, setStatusSaving] = useState(false);

  const STATUS_OPTIONS = [
    { value: "EN_COURS", label: "En cours" },
    { value: "APPROUVEE", label: "Approuvée" },
    { value: "REJETEE", label: "Rejetée" },
    { value: "ANNULEE", label: "Annulée" },
  ];

  const STATUS_LABEL_MAP = {
    BROUILLON: "Brouillon",
    SOUMISE: "Soumise",
    EN_COURS: "En cours",
    APPROUVEE: "Approuvée",
    REJETEE: "Rejetée",
    ANNULEE: "Annulée",
    ...Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s.label])),
  };

  useEffect(() => {
    let alive = true;

    (async () => {
      setLoading(true);
      setErrMsg("");
      try {
        const result = await apiGet(`/api/requests/${id}/`);
        
        if (!alive) return;
        
        if (result.error) {
          setErrMsg(result.error);
        } else {
          setRequest(adaptRequest(result.data));
        }
      } finally {
        if (!alive) return;
        setLoading(false);
      }
    })();

    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="request-detail-container">
          <h1 className="page-title">Détails de la demande</h1>
          <div className="card empty-state-card">
            <p>Chargement…</p>
            <Link className="btn primary" to="/dashboard">
              ← Retour à la liste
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
          <h1 className="page-title">Détails de la demande</h1>
          <ErrorAlert message={errMsg} onDismiss={() => setErrMsg("")} />
          <div className="card empty-state-card">
            <p>Impossible de trouver la demande #{id}.</p>
            <Link className="btn primary" to="/dashboard">
              ← Retour à la liste
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const statusValue = String(request.statut || "").toUpperCase();
  const statusLabel = STATUS_LABEL_MAP[statusValue] || request.statut || "Statut inconnu";

  const timelineLabel = (() => {
    if (statusValue === "APPROUVEE" || statusValue === "REJETEE" || statusValue === "ANNULEE") {
      return "Cloturée";
    }
    return STATUS_LABEL_MAP[statusValue] || statusLabel;
  })();

  const currentIndex = STATUS_STEPS.findIndex(
    (step) => normalizeText(step) === normalizeText(timelineLabel)
  );

  const getStepState = (stepIndex) => {
    if (currentIndex === -1) return "pending";
    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "current";
    return "pending";
  };

  const timelineStatusClass = `timeline-${normalizeStatusClass(timelineLabel || "")}`;

  const derivedComments = (() => {
    if (Array.isArray(request.commentaires) && request.commentaires.length > 0) {
      return request.commentaires;
    }
    const hist = Array.isArray(request.historique) ? request.historique : [];
    const lastWithComment =
      [...hist].find((e) => (e?.commentaire || "").trim().length > 0) ||
      [...hist].find((e) => (e?.details || "").trim().length > 0) ||
      null;

    if (!lastWithComment) return [];

    return [
      {
        auteur: lastWithComment.acteur || lastWithComment.author || "Gestionnaire",
        date: lastWithComment.date,
        texte: (lastWithComment.commentaire || lastWithComment.details || "").trim(),
      },
    ];
  })();

  return (
    <div className="page-wrapper">
      <div className="request-detail-container">
        <header className="request-header">
          <div>
            <p className="request-id">Demande #{request.id}</p>
            <h1 className="request-title">{request.titre || "Sans titre"}</h1>
            <p className="request-subtitle">{request.type ? `Type : ${request.type}` : ""}</p>
          </div>

          <div className={`status-pill status-${normalizeStatusClass(statusLabel)}`}>
            {statusLabel}
          </div>
        </header>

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
            <h2 className="section-title">Informations générales</h2>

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
                <dt>Date de création</dt>
                <dd>{formatDate(request.dateCreation)}</dd>
              </div>

              <div className="meta-row">
                <dt>Dernière mise à jour</dt>
                <dd>{formatDate(request.dateMaj)}</dd>
              </div>
            </dl>
          </section>

          <section className="card">
            <h2 className="section-title">Détails de la demande</h2>
            <p className="description">{request.description || "Aucune description fournie."}</p>
          </section>
        </div>

        <div className="grid-2">
          <section className="card">
            <h2 className="section-title">Documents joints</h2>

            {Array.isArray(request.documents) && request.documents.length > 0 ? (
              <ul className="attachments-list">
                {request.documents.map((doc, index) => (
                  <li key={doc.id || doc.name || index} className="attachment-item">
                    <div className="attachment-icon">📎</div>
                    <div className="attachment-infos">
                      <span className="attachment-name">{doc.name || "Document"}</span>
                      {doc.type ? <span className="attachment-type">{doc.type}</span> : null}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Aucun document joint.</p>
            )}
          </section>

          <section className="card">
  <h2 className="section-title">Commentaires</h2>

  {Array.isArray(request.commentaires) && request.commentaires.length > 0 ? (
    <ul className="comments-list">
      {request.commentaires.map((comment, index) => (
        <li key={comment.id || index} className="comment-item">
          <div className="comment-header">
            <span className="comment-author">
              {comment.auteur || comment.author || "Utilisateur"}
            </span>
            {comment.date ? (
              <span className="comment-date">{formatDate(comment.date)}</span>
            ) : null}
          </div>

          <p className="comment-body">{comment.texte || comment.text || ""}</p>
        </li>
      ))}
    </ul>
  ) : (
    <p className="muted">Aucun commentaire pour le moment.</p>
  )}
</section>
        </div>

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

        <section className="card status-change-card">
          <h2 className="section-title">Changer le statut</h2>

          <ErrorAlert message={statusSaving ? "" : errMsg} onDismiss={() => setErrMsg("")} />

          <div className="status-change-form">
            <select
              value={nextStatus}
              onChange={(e) => setNextStatus(e.target.value)}
              className="status-select"
            >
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
                try {
                  const result = await apiPatch(`/api/requests/${request.id}/status/`, {
                    status: nextStatus,
                    comment: statusComment,
                  });
                  
                  if (result.error) {
                    setErrMsg(result.error);
                  } else {
                    setRequest(adaptRequest(result.data));
                    setStatusComment("");
                    setNextStatus("");
                  }
                } finally {
                  setStatusSaving(false);
                }
              }}
            >
              Appliquer
            </button>
          </div>
        </section>

        <div className="footer-actions">
          <Link className="btn secondary" to="/dashboard">
            ← Retour à la liste
          </Link>
        </div>
      </div>
    </div>
  );
}