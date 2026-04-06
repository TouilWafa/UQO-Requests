import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiGet, apiPatch } from "../../api/apiClient.js";
import { ErrorAlert, SuccessAlert } from "../../components/common/ErrorAlert.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import "./ProfilePage.css";

const ROLE_LABELS = {
  GESTIONNAIRE: "Gestionnaire",
  UTILISATEUR:  "Utilisateur",
  ADMIN:        "Administrateur",
};

export default function ProfilePage() {
  const { currentUser } = useAuth();

  const [form,    setForm]    = useState({ first_name: "", last_name: "" });
  const [meta,    setMeta]    = useState({ email: "", matricule: "", role: "" });
  const [loading, setLoading] = useState(true);
  const [saving,  setSaving]  = useState(false);
  const [error,   setError]   = useState("");
  const [success, setSuccess] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      setError("");
      const result = await apiGet("/api/users/profile/");
      if (!active) return;
      if (result.error) {
        setError(result.error);
      } else {
        setForm({
          first_name: result.data.first_name || "",
          last_name:  result.data.last_name  || "",
        });
        setMeta({
          email:     result.data.email     || "",
          matricule: result.data.matricule || "",
          role:      result.data.role      || "",
        });
      }
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  const validate = () => {
    const errs = {};
    if (!form.first_name.trim())           errs.first_name = "Le prénom est requis.";
    else if (form.first_name.trim().length < 2) errs.first_name = "Minimum 2 caractères.";
    if (!form.last_name.trim())            errs.last_name  = "Le nom est requis.";
    else if (form.last_name.trim().length < 2)  errs.last_name  = "Minimum 2 caractères.";
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setSuccess("");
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
    setSuccess("");
    const result = await apiPatch("/api/users/profile/", {
      first_name: form.first_name.trim(),
      last_name:  form.last_name.trim(),
    });
    setSaving(false);
    if (result.error) {
      setError(result.error);
    } else {
      setSuccess("Profil mis à jour avec succès.");
    }
  };

  const initials = (() => {
    if (form.first_name && form.last_name)
      return `${form.first_name[0]}${form.last_name[0]}`.toUpperCase();
    if (form.first_name) return form.first_name[0].toUpperCase();
    if (meta.email)      return meta.email[0].toUpperCase();
    return "?";
  })();

  const roleLabel = ROLE_LABELS[meta.role] || meta.role;

  const isManager = ["GESTIONNAIRE", "ADMIN"].includes(
    String(currentUser?.role || "").toUpperCase()
  );
  const backPath = isManager ? "/gestion/demandes" : "/dashboard";

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <div className="profile-card">
            <p className="profile-muted">Chargement…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        {/* ── Page header ── */}
        <div className="profile-page-header">
          <p className="profile-breadcrumb">Mon compte</p>
        </div>

        <ErrorAlert message={error}   onDismiss={() => setError("")}   />
        <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

        <div className="profile-grid">

          {/* ── Left: identity card ── */}
          <section className="profile-card profile-identity">
            <div className="profile-avatar-wrap">
              <div className="profile-avatar">{initials}</div>
              <div>
                <p className="profile-fullname">
                  {form.first_name || form.last_name
                    ? `${form.first_name} ${form.last_name}`.trim()
                    : meta.email}
                </p>
                <span className={`profile-role-badge role-${meta.role?.toLowerCase()}`}>
                  {roleLabel}
                </span>
              </div>
            </div>

            <dl className="profile-meta">
              <div className="profile-meta-row">
                <dt>Adresse courriel</dt>
                <dd>{meta.email || "N/A"}</dd>
              </div>
              <div className="profile-meta-row">
                <dt>Matricule</dt>
                <dd>{meta.matricule || "N/A"}</dd>
              </div>
              <div className="profile-meta-row">
                <dt>Rôle</dt>
                <dd>{roleLabel || "N/A"}</dd>
              </div>
            </dl>
          </section>

          {/* ── Right: edit form ── */}
          <section className="profile-card">
            <h2 className="profile-section-title">Modifier les informations</h2>
            <p className="profile-muted" style={{ marginBottom: "20px" }}>
              Seuls le prénom et le nom peuvent être modifiés.
            </p>

            <form onSubmit={handleSubmit} noValidate>
              <div className="profile-field">
                <label className="profile-label" htmlFor="first_name">
                  Prénom
                </label>
                <input
                  id="first_name"
                  name="first_name"
                  className={`profile-input${fieldErrors.first_name ? " input-error" : ""}`}
                  type="text"
                  placeholder="Votre prénom"
                  value={form.first_name}
                  onChange={handleChange}
                  autoComplete="given-name"
                />
                {fieldErrors.first_name && (
                  <p className="profile-field-error">{fieldErrors.first_name}</p>
                )}
              </div>

              <div className="profile-field">
                <label className="profile-label" htmlFor="last_name">
                  Nom
                </label>
                <input
                  id="last_name"
                  name="last_name"
                  className={`profile-input${fieldErrors.last_name ? " input-error" : ""}`}
                  type="text"
                  placeholder="Votre nom"
                  value={form.last_name}
                  onChange={handleChange}
                  autoComplete="family-name"
                />
                {fieldErrors.last_name && (
                  <p className="profile-field-error">{fieldErrors.last_name}</p>
                )}
              </div>

              <div className="profile-form-footer">
                <button
                  type="submit"
                  className="profile-btn-primary"
                  disabled={saving}
                >
                  {saving ? "Enregistrement…" : "Enregistrer les modifications"}
                </button>
              </div>
            </form>
          </section>

        </div>

        {/* ── Footer ── */}
        <div className="profile-footer">
          <Link className="btn secondary" to={backPath}>
            Retour à la page précédente
          </Link>
        </div>

      </div>
    </div>
  );
}