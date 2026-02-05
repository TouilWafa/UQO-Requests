import { Link, useParams } from "react-router-dom";
import { mockRequests } from "../../services/mockData";
import "./RequestDetailPage.css";

// Les statuts possibles 
const STATUS_STEPS = [
  "Brouillon",
  "Soumise",
  "En validation",
  "Cloturée"
];

// Normalisation des chaînes pour comparaisons / classes CSS
const normalizeText = (value = "") =>
  value
    .normalize("NFD") // enlever les accents
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();

// Générer une classe CSS à partir du statut (ex : "En validation" → "en-validation")
const normalizeStatusClass = (status = "") =>
  normalizeText(status).replace(/\s+/g, "-");

export default function RequestDetailPage() {

  const { id } = useParams();
  const request = mockRequests.find((r) => String(r.id) === String(id));

  const currentUser = JSON.parse(localStorage.getItem("currentUser") || "null");
  if (!currentUser) {
    window.location.href = "/login";
    return null;
  }
  
  const isManager = currentUser.role === "gestionnaire";

  // Si la demande n'existe pas : état "not found"
  if (!request) {
    return (
      <div className="page-wrapper">
        <div className="request-detail-container">
          <h1 className="page-title">Détails de la demande</h1>

          <div className="card empty-state-card">
            <p>Impossible de trouver la demande #{id}.</p>
            <Link className="btn primary" to="/demandes">
              ← Retour à la liste des demandes
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // 2. Logique / comportement

  // Index du statut actuel dans la liste STATUS_STEPS
  const currentIndex = STATUS_STEPS.findIndex(
    (step) => normalizeText(step) === normalizeText(request.statut)
  );

  // Déterminer l'état visuel d'une étape dans la timeline
  const getStepState = (stepIndex) => {
    if (currentIndex === -1) return "pending"; // statut non trouvé
    if (stepIndex < currentIndex) return "completed";
    if (stepIndex === currentIndex) return "current";
    return "pending";
  };

  const timelineStatusClass = `timeline-${normalizeStatusClass(
    request.statut || ""
  )}`;

  // -----------------------------
  // 3. Affichage
  // -----------------------------
  return (
    <div className="page-wrapper">
      <div className="request-detail-container">
        {/* HEADER : titre + statut*/}
        <header className="request-header">
          <div>
            <p className="request-id">Demande #{request.id}</p>

            <h1 className="request-title">
              {request.titre || request.title || "Sans titre"}
            </h1>

            <p className="request-subtitle">
              {request.type ? `Type : ${request.type}` : ""}
            </p>
          </div>

          <div
            className={`status-pill status-${normalizeStatusClass(
              request.statut || ""
            )}`}
          >
            {request.statut || "Statut inconnu"}
          </div>
        </header>

        {/* TIMELINE DU STATUT */}
        <section
          className={`card timeline-card ${timelineStatusClass}`}
        >
          <h2 className="section-title">Statut de la demande</h2>

          <div className="timeline">
            {STATUS_STEPS.map((step, index) => {
              const state = getStepState(index);

              return (
                <div key={step} className={`timeline-step ${state}`}>
                  <div className="timeline-dot-wrapper">
                    <span className="timeline-dot" />
                    {index < STATUS_STEPS.length - 1 && (
                      <span className="timeline-line" />
                    )}
                  </div>

                  <span className="timeline-label">{step}</span>
                </div>
              );
            })}
          </div>
        </section>

        {/* GRILLE 1 : Infos + description*/}
        <div className="grid-2">
          <section className="card">
            <h2 className="section-title">Informations générales</h2>

            <dl className="meta-list">
              {/* Demandeur : visible seulement pour le gestionnaire */}
              {isManager && (
                <div className="meta-row">
                  <dt>Demandeur</dt>
                  <dd>{request.demandeur || request.requester || "N/A"}</dd>
                </div>
              )}

              <div className="meta-row">
                <dt>Type</dt>
                <dd>{request.type || "N/A"}</dd>
              </div>

              <div className="meta-row">
                <dt>Date de création</dt>
                <dd>{request.dateCreation || request.createdAt || "N/A"}</dd>
              </div>

              <div className="meta-row">
                <dt>Dernière mise à jour</dt>
                <dd>{request.dateMaj || "N/A"}</dd>
              </div>
            </dl>
          </section>

          <section className="card">
            <h2 className="section-title">Détails de la demande</h2>

            <p className="description">
              {request.description || "Aucune description fournie."}
            </p>
          </section>
        </div>

        {/*GRILLE 2 : Documents + commentaires*/}
        <div className="grid-2">
          {/* Documents joints */}
          <section className="card">
            <h2 className="section-title">Documents joints</h2>

            {Array.isArray(request.documents) &&
            request.documents.length > 0 ? (
              <ul className="attachments-list">
                {request.documents.map((doc, index) => (
                  <li
                    key={doc.id || doc.name || index}
                    className="attachment-item"
                  >
                    <div className="attachment-icon">📎</div>

                    <div className="attachment-infos">
                      <span className="attachment-name">
                        {doc.name || "Document"}
                      </span>

                      {doc.type && (
                        <span className="attachment-type">{doc.type}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Aucun document joint.</p>
            )}
          </section>

          {/* Commentaires */}
          <section className="card">
            <h2 className="section-title">Commentaires</h2>

            {Array.isArray(request.commentaires) &&
            request.commentaires.length > 0 ? (
              <ul className="comments-list">
                {request.commentaires.map((comment, index) => (
                  <li key={comment.id || index} className="comment-item">
                    <div className="comment-header">
                      <span className="comment-author">
                        {comment.auteur || comment.author || "Utilisateur"}
                      </span>

                      {comment.date && (
                        <span className="comment-date">{comment.date}</span>
                      )}
                    </div>

                    <p className="comment-body">
                      {comment.texte || comment.text || ""}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">Aucun commentaire pour le moment.</p>
            )}
          </section>
        </div>

        {/*HISTORIQUE*/}
        <section className="card history-card">
          <h2 className="section-title">Historique de la demande</h2>

          {Array.isArray(request.historique) &&
          request.historique.length > 0 ? (
            <ul className="history-list">
              {request.historique.map((event, index) => (
                <li key={index} className="history-item">
                  <div className="history-marker" />

                  <div className="history-content">
                    <div className="history-header">
                      <span className="history-type">{event.type}</span>
                      <span className="history-date">{event.date}</span>
                    </div>

                    <p className="history-actor">{event.acteur}</p>

                    <p className="history-details">{event.details}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">
              Aucun historique disponible pour cette demande.
            </p>
          )}
        </section>

        {/*FOOTER*/}
        <div className="footer-actions">
          <Link className="btn secondary" to="/dashboard">
            ← Retour à la liste
          </Link>
        </div>
      </div>
    </div>
  );
}
