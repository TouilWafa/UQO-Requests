import { Link, useParams } from "react-router-dom";
import { useEffect, useRef, useState } from "react";

import "./RequestDetailPage.css";
import { apiGet, apiPatch, apiPost } from "../../api/apiClient.js";
import { adaptRequest } from "../../api/requests";
import { ErrorAlert, SuccessAlert } from "../../components/common/ErrorAlert.jsx";
import Spinner from "../../components/common/Spinner.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";

function getInitials(nom, email) {
  const parts = (nom || email || "?").trim().split(/\s+/);
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return (parts[0][0] || "?").toUpperCase();
}

function AuthorPopup({ nom, email, role, alignRight = false }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handle = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  return (
    <div className="author-chip-wrap" ref={wrapRef}>
      <div className="author-chip">
        <span className="author-chip-avatar">{getInitials(nom, email)}</span>
        <span className="author-chip-name">{nom || email}</span>
        <button className="author-chip-icon" onClick={() => setOpen((o) => !o)} title="Voir le profil">
          <svg width="13" height="13" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.8"/>
            <path d="M10 9v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
            <circle cx="10" cy="6.5" r="1" fill="currentColor"/>
          </svg>
        </button>
      </div>
      {open && (
        <div className="author-popup" style={alignRight ? { left: "auto", right: 0 } : {}}>
          <button className="author-popup-close" onClick={() => setOpen(false)}>×</button>
          <p className="author-popup-name">{nom || email}</p>
          <p className="author-popup-email">{email}</p>
          <span className="author-popup-role">{role}</span>
        </div>
      )}
    </div>
  );
}

const normalizeText = (v = "") =>
  String(v ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

const normalizeStatusClass = (s = "") => normalizeText(s).replace(/\s+/g, "-");

const formatDate = (iso) => {
  if (!iso) return "N/A";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("fr-CA", {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit",
  }).format(d);
};

const STATUS_STEPS = ["Soumise", "En cours", "Traitée"];

const STATUS_OPTIONS = [
  { value: "EN_COURS",  label: "En cours"  },
  { value: "APPROUVEE", label: "Approuvée" },
  { value: "REJETEE",   label: "Rejetée"   },
];

const STATUS_LABEL_MAP = {
  SOUMISE: "Soumise", EN_COURS: "En cours",
  APPROUVEE: "Approuvée", REJETEE: "Rejetée",
  ...Object.fromEntries(STATUS_OPTIONS.map((s) => [s.value, s.label])),
};

export default function GestionRequestDetailPage() {
  const { id } = useParams();
  const { currentUser } = useAuth();

  const [request,        setRequest]        = useState(null);
  const [history,        setHistory]        = useState([]);
  const [comments,       setComments]       = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [errMsg,         setErrMsg]         = useState("");
  const [commentText,    setCommentText]    = useState("");
  const [commentSaving,  setCommentSaving]  = useState(false);
  const [commentSuccess, setCommentSuccess] = useState("");
  const [statusSaving,   setStatusSaving]   = useState(false);
  const [nextStatus,     setNextStatus]     = useState("");
  const [statusSuccess,  setStatusSuccess]  = useState("");
  const commentsEndRef = useRef(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      setErrMsg("");
      const [r, h, c] = await Promise.all([
        apiGet(`/api/requests/${id}/`),
        apiGet(`/api/requests/${id}/history/`),
        apiGet(`/api/requests/${id}/comments/`),
      ]);
      if (!alive) return;
      if (r.error) { setErrMsg(r.error); setRequest(null); }
      else setRequest(adaptRequest(r.data));
      if (!h.error) setHistory(h.data || []);
      if (!c.error) setComments(c.data || []);
      setLoading(false);
    })();
    return () => { alive = false; };
  }, [id]);

  if (!currentUser) { window.location.href = "/login"; return null; }

  if (loading) return (
    <div className="page-wrapper"><div className="request-detail-container">
      <div className="card empty-state-card"><Spinner /></div>
    </div></div>
  );

  if (!request) return (
    <div className="page-wrapper"><div className="request-detail-container">
      <ErrorAlert message={errMsg} onDismiss={() => setErrMsg("")} />
      <div className="card empty-state-card">
        <p>Impossible de trouver la demande #{id}.</p>
        <Link className="btn secondary" to="/gestion/demandes">Retour au tableau de bord</Link>
      </div>
    </div></div>
  );

  const statusValue   = String(request.statut || "").toUpperCase();
  const statusLabel   = STATUS_LABEL_MAP[statusValue] || request.statut || "Statut inconnu";
  const timelineLabel = (statusValue === "APPROUVEE" || statusValue === "REJETEE") ? "Traitée" : statusLabel;
  const currentIndex  = STATUS_STEPS.findIndex((s) => normalizeText(s) === normalizeText(timelineLabel));
  const timelineClass = `timeline-${normalizeStatusClass(timelineLabel)}`;
  const getStepState  = (i) => currentIndex === -1 ? "pending" : i < currentIndex ? "completed" : i === currentIndex ? "current" : "pending";

  const handleStatusSave = async () => {
    if (!nextStatus) return;
    setStatusSaving(true);
    setErrMsg("");
    const result = await apiPatch(`/api/requests/${request.id}/status/`, { status: nextStatus });
    setStatusSaving(false);
    if (result.error) {
      setErrMsg(result.error);
      setNextStatus("");
    } else {
      setRequest(adaptRequest(result.data));
      setNextStatus("");
      setStatusSuccess("Le statut a bien été changé.");
      setTimeout(() => setStatusSuccess(""), 3000);
      const hr = await apiGet(`/api/requests/${request.id}/history/`);
      if (!hr.error) setHistory(hr.data || []);
    }
  };

  const handleAddComment = async () => {
    const text = commentText.trim();
    if (!text) return;
    if (text.length > 1000) {
      setErrMsg("Le commentaire ne peut pas dépasser 1000 caractères.");
      return;
    }
    setCommentSaving(true);
    setErrMsg("");
    const result = await apiPost(`/api/requests/${request.id}/comments/`, { texte: text });
    setCommentSaving(false);
    if (result.error) { setErrMsg(result.error); return; }
    setComments((prev) => [...prev, result.data]);
    setCommentText("");
    setCommentSuccess("Commentaire ajouté.");
    setTimeout(() => setCommentSuccess(""), 3000);
    setTimeout(() => commentsEndRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    const hr = await apiGet(`/api/requests/${request.id}/history/`);
    if (!hr.error) setHistory(hr.data || []);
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
          <div className="request-header-right">
            <Link className="btn secondary" to="/gestion/demandes">← Retour au tableau de bord</Link>
            <div className={`status-pill status-${normalizeStatusClass(statusLabel)}`}>{statusLabel}</div>
          </div>
        </header>

        <section className={`card timeline-card ${timelineClass}`}>
          <h2 className="section-title">Statut de la demande</h2>
          <div className="timeline">
            {STATUS_STEPS.map((step, i) => (
              <div key={step} className={`timeline-step ${getStepState(i)}`}>
                <div className="timeline-dot-wrapper">
                  <span className="timeline-dot" />
                  {i < STATUS_STEPS.length - 1 && <span className="timeline-line" />}
                </div>
                <span className="timeline-label">{step}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="card status-action-card">
          <div className="status-action-left">
            <p className="status-action-title">Changer le statut</p>
          </div>
          <div className="status-action-right">
            <select value={nextStatus} onChange={(e) => setNextStatus(e.target.value)} className="status-select">
              <option value="">Choisir…</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <button className="btn primary" disabled={statusSaving || !nextStatus} onClick={handleStatusSave}>
              {statusSaving ? "Enregistrement…" : "Enregistrer"}
            </button>
          </div>
          {(statusSuccess || errMsg) && (
            <div className="status-action-feedback">
              <SuccessAlert message={statusSuccess} onDismiss={() => setStatusSuccess("")} />
              <ErrorAlert message={errMsg} onDismiss={() => setErrMsg("")} />
            </div>
          )}
        </section>

        <div className="grid-2">
          <section className="card">
            <h2 className="section-title">Informations générales</h2>
            <dl className="meta-list">
              <div className="meta-row">
                <dt>Demandeur</dt>
                <dd>
                  <AuthorPopup
                    nom={request.requester}
                    email={request.requesterEmail}
                    role="Utilisateur"
                    alignRight={true}
                  />
                </dd>
              </div>
              <div className="meta-row"><dt>Type</dt><dd>{request.type || "N/A"}</dd></div>
              <div className="meta-row"><dt>Date de création</dt><dd>{formatDate(request.dateCreation)}</dd></div>
              <div className="meta-row"><dt>Dernière mise à jour</dt><dd>{formatDate(request.dateMaj)}</dd></div>
            </dl>
          </section>
          <section className="card">
            <h2 className="section-title">Description</h2>
            <p className="description">{request.description || "Aucune description fournie."}</p>
          </section>
        </div>

        <div className="grid-2" style={{ marginTop: "18px" }}>
          <section className="card">
            <h2 className="section-title">Commentaires</h2>
            {comments.length > 0 ? (
              <ul className="chat-list">
                {comments.map((c, i) => {
                  const isMine = (c.auteur || "") === (currentUser?.email || "");
                  return (
                    <li key={c.id || i} className={`chat-item ${isMine ? "chat-mine" : "chat-other"}`}>
                      <AuthorPopup
                        nom={c.auteur_nom || c.auteur}
                        email={c.auteur}
                        role={c.auteur_role}
                        alignRight={isMine}
                      />
                      <div className={`chat-bubble ${isMine ? "bubble-mine" : "bubble-other"}`}>
                        {c.texte || c.text || ""}
                      </div>
                      {c.date && <span className="chat-date">{formatDate(c.date)}</span>}
                    </li>
                  );
                })}
              </ul>
            ) : <p className="muted">Aucun commentaire pour le moment.</p>}
            <div ref={commentsEndRef} />
            <div className="comment-form">
              <SuccessAlert message={commentSuccess} onDismiss={() => setCommentSuccess("")} />
              <textarea className="comment-textarea" rows={3}
                placeholder="Ajouter un commentaire… (1–1000 caractères)"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                maxLength={1000}
              />
              <div className="comment-char-count">{commentText.length}/1000</div>
              <button className="btn primary" disabled={commentSaving || !commentText.trim()} onClick={handleAddComment}>
                {commentSaving ? "Envoi…" : "Envoyer"}
              </button>
            </div>
          </section>

          <section className="card">
            <h2 className="section-title">Historique</h2>
            {history.length > 0 ? (
              <ul className="history-list">
                {history.map((event, i) => {
                  const isC  = event.type === "Création";
                  const isCo = event.type === "Commentaire ajouté";
                  return (
                    <li key={i} className="history-item">
                      <div className={`history-marker ${isC ? "creation" : isCo ? "comment" : "status"}`} />
                      <div className="history-content">
                        <div className="history-header">
                          <span className={`history-badge ${isC ? "badge-creation" : isCo ? "badge-comment" : "badge-status"}`}>
                            {event.type}
                          </span>
                          <span className="history-date">{formatDate(event.date)}</span>
                        </div>
                        <p className="history-actor">{event.acteur}</p>
                        <p className="history-details">{event.details}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : <p className="muted">Aucun historique disponible.</p>}
          </section>
        </div>

        <div className="footer-actions">
          <Link className="btn secondary" to="/gestion/demandes">← Retour au tableau de bord</Link>
        </div>

      </div>
    </div>
  );
}