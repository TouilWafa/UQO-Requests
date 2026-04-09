import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { apiGet, apiPatch, apiPost } from "../../api/apiClient.js";
import { ErrorAlert, SuccessAlert } from "../../components/common/ErrorAlert.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import "./ProfilePage.css";

// ── Constants ────────────────────────────────────────────────────────────────

const ROLE_LABELS = {
  GESTIONNAIRE: "Gestionnaire",
  UTILISATEUR:  "Utilisateur",
  ADMIN:        "Administrateur",
};

const PASSWORD_RULES = [
  { key: "length",  label: "Minimum 8 caractères",         test: (v) => v.length >= 8 },
  { key: "upper",   label: "Au moins une majuscule",        test: (v) => /[A-Z]/.test(v) },
  { key: "digit",   label: "Au moins un chiffre",           test: (v) => /[0-9]/.test(v) },
  { key: "special", label: "Au moins un caractère spécial", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

const PW_INITIAL = { current_password: "", new_password: "", confirm_password: "" };

// ── Sub-components ────────────────────────────────────────────────────────────

function PasswordChecklist({ value }) {
  if (!value) return null;
  return (
    <ul className="profile-pw-rules">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value);
        return (
          <li key={rule.key} className={ok ? "pw-rule-ok" : "pw-rule-fail"}>
            <span className="pw-rule-icon">{ok ? "✓" : "✗"}</span>
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}

// ── Validation ────────────────────────────────────────────────────────────────

function validatePwField(name, value, all) {
  switch (name) {
    case "current_password":
      if (!value) return "Le mot de passe actuel est requis.";
      return "";
    case "new_password":
      if (!value) return "Le nouveau mot de passe est requis.";
      if (value.length < 8) return "Minimum 8 caractères.";
      if (!/[A-Z]/.test(value)) return "Au moins une majuscule requise.";
      if (!/[0-9]/.test(value)) return "Au moins un chiffre requis.";
      if (!/[^A-Za-z0-9]/.test(value)) return "Au moins un caractère spécial requis.";
      if (value === all.current_password) return "Le nouveau mot de passe doit être différent de l'actuel.";
      return "";
    case "confirm_password":
      if (!value) return "Veuillez confirmer le mot de passe.";
      if (value !== all.new_password) return "Les mots de passe ne correspondent pas.";
      return "";
    default:
      return "";
  }
}

function validateAllPw(values) {
  return Object.fromEntries(
    Object.keys(values).map((k) => [k, validatePwField(k, values[k], values)])
  );
}

// ── Main component ────────────────────────────────────────────────────────────

export default function ProfilePage() {
  const { currentUser } = useAuth();

  const [form,        setForm]        = useState({ first_name: "", last_name: "" });
  const [meta,        setMeta]        = useState({ email: "", matricule: "", role: "" });
  const [loading,     setLoading]     = useState(true);
  const [saving,      setSaving]      = useState(false);
  const [error,       setError]       = useState("");
  const [success,     setSuccess]     = useState("");
  const [fieldErrors, setFieldErrors] = useState({});

  const [pwOpen,    setPwOpen]    = useState(false);
  const [pwForm,    setPwForm]    = useState(PW_INITIAL);
  const [pwTouched, setPwTouched] = useState({});
  const [pwErrors,  setPwErrors]  = useState({});
  const [pwSaving,  setPwSaving]  = useState(false);
  const [pwError,   setPwError]   = useState("");
  const [pwSuccess, setPwSuccess] = useState("");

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
        setForm({ first_name: result.data.first_name || "", last_name: result.data.last_name || "" });
        setMeta({ email: result.data.email || "", matricule: result.data.matricule || "", role: result.data.role || "" });
      }
      setLoading(false);
    })();
    return () => { active = false; };
  }, []);

  // ── Profile handlers ──
  const validateProfile = () => {
    const errs = {};
    if (!form.first_name.trim())                errs.first_name = "Le prénom est requis.";
    else if (form.first_name.trim().length < 2) errs.first_name = "Minimum 2 caractères.";
    if (!form.last_name.trim())                 errs.last_name  = "Le nom est requis.";
    else if (form.last_name.trim().length < 2)  errs.last_name  = "Minimum 2 caractères.";
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setSuccess("");
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const errs = validateProfile();
    if (Object.keys(errs).length > 0) { setFieldErrors(errs); return; }
    setSaving(true);
    setError("");
    setSuccess("");
    const result = await apiPatch("/api/users/profile/", {
      first_name: form.first_name.trim(),
      last_name:  form.last_name.trim(),
    });
    setSaving(false);
    if (result.error) setError(result.error);
    else setSuccess("Profil mis à jour avec succès.");
  };

  // ── Password handlers ──
  const pwVisibleError = (name) => (pwTouched[name] ? pwErrors[name] || "" : "");

  const handlePwChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...pwForm, [name]: value };
    setPwForm(updated);
    setPwError("");
    if (pwTouched[name]) {
      setPwErrors((prev) => ({ ...prev, [name]: validatePwField(name, value, updated) }));
    }
  };

  const handlePwBlur = (e) => {
    const { name, value } = e.target;
    setPwTouched((prev) => ({ ...prev, [name]: true }));
    setPwErrors((prev) => ({ ...prev, [name]: validatePwField(name, value, pwForm) }));
  };

  const handlePwSubmit = async (e) => {
    e.preventDefault();
    const allTouched = Object.fromEntries(Object.keys(PW_INITIAL).map((k) => [k, true]));
    setPwTouched(allTouched);
    const errs = validateAllPw(pwForm);
    setPwErrors(errs);
    if (Object.values(errs).some(Boolean)) return;

    setPwSaving(true);
    setPwError("");
    setPwSuccess("");
    const result = await apiPost("/api/auth/change-password/", {
      current_password: pwForm.current_password,
      new_password:     pwForm.new_password,
      confirm_password: pwForm.confirm_password,
    });
    setPwSaving(false);

    if (result.error) { setPwError(result.error); return; }

    setPwSuccess("Mot de passe modifié avec succès.");
    setPwForm(PW_INITIAL);
    setPwTouched({});
    setPwErrors({});
    setTimeout(() => setPwOpen(false), 1800);
  };

  const handlePwToggle = () => {
    setPwOpen((prev) => {
      if (prev) {
        setPwForm(PW_INITIAL);
        setPwTouched({});
        setPwErrors({});
        setPwError("");
        setPwSuccess("");
      }
      return !prev;
    });
  };

  // ── Derived ──
  const initials = (() => {
    if (form.first_name && form.last_name) return `${form.first_name[0]}${form.last_name[0]}`.toUpperCase();
    if (form.first_name) return form.first_name[0].toUpperCase();
    if (meta.email)      return meta.email[0].toUpperCase();
    return "?";
  })();

  const roleLabel = ROLE_LABELS[meta.role] || meta.role;
  const isManager = ["GESTIONNAIRE", "ADMIN"].includes(String(currentUser?.role || "").toUpperCase());
  const backPath  = isManager ? "/gestion/demandes" : "/dashboard";

  if (loading) {
    return (
      <div className="profile-page">
        <div className="profile-container">
          <div className="profile-card"><p className="profile-muted">Chargement…</p></div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">

        <div className="profile-page-header">
          <p className="profile-breadcrumb">Mon compte</p>
        </div>

        <ErrorAlert   message={error}   onDismiss={() => setError("")}   />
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

          {/* ── Right column ── */}
          <div className="profile-right-col">

            {/* Edit name */}
            <section className="profile-card">
              <h2 className="profile-section-title">Modifier les informations</h2>
              <p className="profile-muted" style={{ marginBottom: "20px" }}>
                Seuls le prénom et le nom peuvent être modifiés.
              </p>

              <form onSubmit={handleProfileSubmit} noValidate>
                <div className="profile-name-row">
                  <div className="profile-field">
                    <label className="profile-label" htmlFor="first_name">Prénom</label>
                    <input
                      id="first_name" name="first_name" type="text"
                      className={`profile-input${fieldErrors.first_name ? " input-error" : ""}`}
                      placeholder="Votre prénom"
                      value={form.first_name}
                      onChange={handleChange}
                      autoComplete="given-name"
                    />
                    {fieldErrors.first_name && <p className="profile-field-error">{fieldErrors.first_name}</p>}
                  </div>

                  <div className="profile-field">
                    <label className="profile-label" htmlFor="last_name">Nom</label>
                    <input
                      id="last_name" name="last_name" type="text"
                      className={`profile-input${fieldErrors.last_name ? " input-error" : ""}`}
                      placeholder="Votre nom"
                      value={form.last_name}
                      onChange={handleChange}
                      autoComplete="family-name"
                    />
                    {fieldErrors.last_name && <p className="profile-field-error">{fieldErrors.last_name}</p>}
                  </div>
                </div>

                <div className="profile-form-footer">
                  <button type="submit" className="profile-btn-primary" disabled={saving}>
                    {saving ? "Enregistrement…" : "Enregistrer les modifications"}
                  </button>
                </div>
              </form>
            </section>

            {/* Password — collapsible accordion */}
            <section className="profile-card profile-card-pw">
              <button
                type="button"
                className="profile-pw-toggle"
                onClick={handlePwToggle}
                aria-expanded={pwOpen}
              >
                <div className="profile-pw-toggle-left">
                  <span className="profile-pw-lock">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                      <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                    </svg>
                  </span>
                  <div>
                    <p className="profile-section-title" style={{ margin: 0 }}>Changer le mot de passe</p>
                    <p className="profile-muted" style={{ margin: "2px 0 0" }}>
                      {pwOpen ? "Cliquez pour fermer" : "Modifier votre mot de passe de connexion"}
                    </p>
                  </div>
                </div>
                <span className={`profile-pw-chevron${pwOpen ? " open" : ""}`}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="6 9 12 15 18 9"/>
                  </svg>
                </span>
              </button>

              {pwOpen && (
                <div className="profile-pw-body">
                  <div className="profile-pw-divider" />

                  <ErrorAlert   message={pwError}   onDismiss={() => setPwError("")}   />
                  <SuccessAlert message={pwSuccess} onDismiss={() => setPwSuccess("")} />

                  <form onSubmit={handlePwSubmit} noValidate>
                    <div className="profile-field">
                      <label className="profile-label" htmlFor="current_password">
                        Mot de passe actuel <span className="profile-required">*</span>
                      </label>
                      <input
                        id="current_password" name="current_password" type="password"
                        className={`profile-input${pwVisibleError("current_password") ? " input-error" : ""}`}
                        placeholder="Votre mot de passe actuel"
                        value={pwForm.current_password}
                        onChange={handlePwChange}
                        onBlur={handlePwBlur}
                        autoComplete="current-password"
                        maxLength={128}
                      />
                      {pwVisibleError("current_password") && (
                        <p className="profile-field-error">{pwVisibleError("current_password")}</p>
                      )}
                    </div>

                    <div className="profile-field">
                      <label className="profile-label" htmlFor="new_password">
                        Nouveau mot de passe <span className="profile-required">*</span>
                      </label>
                      <input
                        id="new_password" name="new_password" type="password"
                        className={`profile-input${pwVisibleError("new_password") ? " input-error" : ""}`}
                        placeholder="Min. 8 car., majuscule, chiffre, symbole"
                        value={pwForm.new_password}
                        onChange={handlePwChange}
                        onBlur={handlePwBlur}
                        autoComplete="new-password"
                        maxLength={128}
                      />
                      {pwVisibleError("new_password") && (
                        <p className="profile-field-error">{pwVisibleError("new_password")}</p>
                      )}
                      <PasswordChecklist value={pwForm.new_password} />
                    </div>

                    <div className="profile-field">
                      <label className="profile-label" htmlFor="confirm_password">
                        Confirmer le mot de passe <span className="profile-required">*</span>
                      </label>
                      <input
                        id="confirm_password" name="confirm_password" type="password"
                        className={`profile-input${pwVisibleError("confirm_password") ? " input-error" : ""}`}
                        placeholder="Répétez le nouveau mot de passe"
                        value={pwForm.confirm_password}
                        onChange={handlePwChange}
                        onBlur={handlePwBlur}
                        autoComplete="new-password"
                        maxLength={128}
                      />
                      {pwVisibleError("confirm_password") && (
                        <p className="profile-field-error">{pwVisibleError("confirm_password")}</p>
                      )}
                    </div>

                    <div className="profile-form-footer">
                      <button type="submit" className="profile-btn-primary" disabled={pwSaving}>
                        {pwSaving ? "Modification en cours…" : "Modifier le mot de passe"}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </section>

          </div>
        </div>

        <div className="profile-footer">
          <Link className="btn secondary" to={backPath}>
            ← Retour au tableau de bord
          </Link>
        </div>

      </div>
    </div>
  );
}