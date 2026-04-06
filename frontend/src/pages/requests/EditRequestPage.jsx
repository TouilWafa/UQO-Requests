import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { apiGet, apiPut } from "../../api/apiClient.js";
import { ErrorAlert } from "../../components/common/ErrorAlert.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import "./EditRequestPage.css";

const TYPE_OPTIONS = [
  { value: "LOGICIEL",      label: "Logiciel"      },
  { value: "MATERIEL",      label: "Matériel"      },
  { value: "REMBOURSEMENT", label: "Remboursement" },
  { value: "AUTRE",         label: "Autre"         },
];

export default function EditRequestPage() {
  const { id }       = useParams();
  const navigate     = useNavigate();
  const { currentUser } = useAuth();

  const [form,        setForm]        = useState({ title: "", description: "", type: "LOGICIEL", status: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);
  const [error,       setError]       = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      const result = await apiGet(`/api/requests/${id}/`);
      if (!active) return;
      if (result.error) {
        setError(result.error);
      } else {
        setForm({
          title:       result.data.title       || "",
          description: result.data.description || "",
          type:        result.data.type        || "LOGICIEL",
          status:      result.data.status      || "",
        });
      }
      setLoading(false);
    })();
    return () => { active = false; };
  }, [id]);

  const isManager = ["GESTIONNAIRE", "ADMIN"].includes(
    String(currentUser?.role || "").toUpperCase()
  );
  const canEdit = !isManager && (form.status === "SOUMISE" || form.status === "Soumise");

  const validate = () => {
    const errs = {};
    if (!form.title.trim())
      errs.title = "Le titre est obligatoire.";
    else if (form.title.trim().length < 3)
      errs.title = "Le titre doit contenir au moins 3 caractères.";

    if (!form.description.trim())
      errs.description = "La description est obligatoire.";
    else if (form.description.trim().length < 10)
      errs.description = "La description doit contenir au moins 10 caractères.";

    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setSaving(true);
    setError("");
    const result = await apiPut(`/api/requests/${id}/edit/`, {
      title:       form.title.trim(),
      description: form.description.trim(),
      type:        form.type,
    });
    setSaving(false);
    if (result.error) {
      setError(result.error);
      return;
    }
    navigate(`/demandes/${id}`);
  };

  if (loading) {
    return (
      <div className="edit-page">
        <div className="edit-container">
          <div className="edit-card">
            <p className="edit-muted">Chargement…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-page">
      <div className="edit-container">

        {/* ── Header ── */}
        <header className="edit-header">
          <div>
            <p className="edit-breadcrumb">Demande #{id}</p>
            <h1 className="edit-title">Modifier la demande</h1>
            <p className="edit-subtitle">
              Seules les demandes au statut <strong>Soumise</strong> peuvent être modifiées.
            </p>
          </div>
        </header>

        <ErrorAlert message={error} onDismiss={() => setError("")} />

        {!canEdit ? (
          <div className="edit-card edit-blocked">
            <div className="edit-blocked-icon">⚠</div>
            <p className="edit-blocked-title">Modification impossible</p>
            <p className="edit-muted">
              {isManager
                ? "Les gestionnaires ne peuvent pas modifier les demandes."
                : "Cette demande ne peut plus être modifiée car son statut n'est plus « Soumise »."}
            </p>
            <Link className="btn secondary" to={`/demandes/${id}`}>
              Retour au détail
            </Link>
          </div>
        ) : (
          <div className="edit-card">
            <form onSubmit={handleSubmit} noValidate>

              {/* Title */}
              <div className="edit-field">
                <label className="edit-label" htmlFor="title">
                  Titre <span className="edit-required">*</span>
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  className={`edit-input${fieldErrors.title ? " input-error" : ""}`}
                  placeholder="Titre de la demande"
                  value={form.title}
                  onChange={handleChange}
                  autoComplete="off"
                />
                {fieldErrors.title && (
                  <p className="edit-field-error">{fieldErrors.title}</p>
                )}
              </div>

              {/* Description */}
              <div className="edit-field">
                <label className="edit-label" htmlFor="description">
                  Description <span className="edit-required">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={6}
                  className={`edit-textarea${fieldErrors.description ? " input-error" : ""}`}
                  placeholder="Décrivez votre demande en détail"
                  value={form.description}
                  onChange={handleChange}
                />
                {fieldErrors.description && (
                  <p className="edit-field-error">{fieldErrors.description}</p>
                )}
              </div>

              {/* Type */}
              <div className="edit-field">
                <label className="edit-label" htmlFor="type">
                  Type <span className="edit-required">*</span>
                </label>
                <select
                  id="type"
                  name="type"
                  className="edit-select"
                  value={form.type}
                  onChange={handleChange}
                >
                  {TYPE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Actions */}
              <div className="edit-actions">
                <Link className="btn secondary" to={`/demandes/${id}`}>
                  Annuler
                </Link>
                <button
                  type="submit"
                  className="btn primary"
                  disabled={saving}
                >
                  {saving ? "Enregistrement…" : "Enregistrer les modifications"}
                </button>
              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}