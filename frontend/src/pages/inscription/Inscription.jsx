import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiPost } from "../../api/apiClient.js";
import { ErrorAlert, SuccessAlert } from "../../components/common/ErrorAlert.jsx";
import "./Inscription.css";

// ── Helpers ──────────────────────────────────────────────────────────────────

const normalize = (v) => v.trim().replace(/\s+/g, " ");

const NAME_REGEX = /^[\p{L}\s\-']+$/u;

function validateField(name, value, allValues) {
  switch (name) {
    case "prenom":
    case "nom": {
      const v = value.trim();
      const label = name === "prenom" ? "prénom" : "nom";
      if (!v) return `Le ${label} est requis.`;
      if (v.length < 2)  return `Le ${label} doit contenir au moins 2 caractères.`;
      if (v.length > 50) return `Le ${label} ne peut pas dépasser 50 caractères.`;
      if (!NAME_REGEX.test(v)) return `Le ${label} ne peut contenir que des lettres.`;
      return "";
    }
    case "email":
      if (!value.trim()) return "L'adresse courriel est requise.";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return "L'adresse courriel est invalide.";
      return "";
    case "password":
      if (!value) return "Le mot de passe est requis.";
      if (value.length < 8) return "Le mot de passe doit contenir au moins 8 caractères.";
      if (!/[A-Z]/.test(value)) return "Le mot de passe doit contenir au moins une majuscule.";
      if (!/[0-9]/.test(value)) return "Le mot de passe doit contenir au moins un chiffre.";
      if (!/[^A-Za-z0-9]/.test(value)) return "Le mot de passe doit contenir au moins un caractère spécial.";
      return "";
    case "confirmPassword":
      if (!value) return "Veuillez confirmer votre mot de passe.";
      if (value !== allValues.password) return "Les mots de passe ne correspondent pas.";
      return "";
    default:
      return "";
  }
}

function validateAll(values) {
  return Object.fromEntries(
    Object.keys(values).map((k) => [k, validateField(k, values[k], values)])
  );
}

// ── Password strength checklist ──────────────────────────────────────────────

const PASSWORD_RULES = [
  { key: "length",  label: "Minimum 8 caractères",         test: (v) => v.length >= 8 },
  { key: "upper",   label: "Au moins une majuscule",        test: (v) => /[A-Z]/.test(v) },
  { key: "digit",   label: "Au moins un chiffre",           test: (v) => /[0-9]/.test(v) },
  { key: "special", label: "Au moins un caractère spécial", test: (v) => /[^A-Za-z0-9]/.test(v) },
];

function PasswordChecklist({ value }) {
  if (!value) return null;
  return (
    <ul className="insc-password-rules">
      {PASSWORD_RULES.map((rule) => {
        const ok = rule.test(value);
        return (
          <li key={rule.key} className={ok ? "rule-ok" : "rule-fail"}>
            <span className="rule-icon">{ok ? "✓" : "✗"}</span>
            {rule.label}
          </li>
        );
      })}
    </ul>
  );
}

// ── Component ────────────────────────────────────────────────────────────────

const INITIAL = { prenom: "", nom: "", email: "", password: "", confirmPassword: "" };

export default function Inscription() {
  const navigate = useNavigate();

  const [form,        setForm]        = useState(INITIAL);
  const [touched,     setTouched]     = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [success,     setSuccess]     = useState("");
  const [loading,     setLoading]     = useState(false);

  const visibleError = (name) => (touched[name] ? fieldErrors[name] || "" : "");

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updated = { ...form, [name]: value };
    setForm(updated);
    setSubmitError("");
    if (touched[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value, updated) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value, form) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const allTouched = Object.fromEntries(Object.keys(INITIAL).map((k) => [k, true]));
    setTouched(allTouched);

    const errs = validateAll(form);
    setFieldErrors(errs);

    if (Object.values(errs).some(Boolean)) return;

    setLoading(true);
    setSubmitError("");

    const result = await apiPost("/api/auth/register/", {
      first_name:       normalize(form.prenom),
      last_name:        normalize(form.nom),
      email:            form.email.trim().toLowerCase(),
      password:         form.password,
      password_confirm: form.confirmPassword,
    });

    setLoading(false);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }

    setSuccess("Inscription réussie ! Redirection…");
    setTimeout(() => navigate("/login"), 1200);
  };

  return (
    <div className="insc-page">
      <div className="insc-card">

        {/* ── Home link ── */}
        <Link to="/" className="insc-home">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Accueil
        </Link>

        <div className="insc-header">
          <h1 className="insc-title">Créer un compte</h1>
          <p className="insc-subtitle">Rejoignez UQO-Requests en quelques secondes.</p>
        </div>

        <ErrorAlert   message={submitError} onDismiss={() => setSubmitError("")} />
        <SuccessAlert message={success}     onDismiss={() => setSuccess("")} />

        <form onSubmit={handleSubmit} noValidate>

          <div className="insc-row">
            <div className="insc-field">
              <label className="insc-label" htmlFor="prenom">
                Prénom <span className="insc-required">*</span>
              </label>
              <input
                id="prenom" name="prenom" type="text"
                className={`insc-input${visibleError("prenom") ? " insc-input-error" : ""}`}
                placeholder="Votre prénom"
                value={form.prenom}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="given-name"
                maxLength={50}
              />
              {visibleError("prenom") && <p className="insc-field-error">{visibleError("prenom")}</p>}
            </div>

            <div className="insc-field">
              <label className="insc-label" htmlFor="nom">
                Nom <span className="insc-required">*</span>
              </label>
              <input
                id="nom" name="nom" type="text"
                className={`insc-input${visibleError("nom") ? " insc-input-error" : ""}`}
                placeholder="Votre nom"
                value={form.nom}
                onChange={handleChange}
                onBlur={handleBlur}
                autoComplete="family-name"
                maxLength={50}
              />
              {visibleError("nom") && <p className="insc-field-error">{visibleError("nom")}</p>}
            </div>
          </div>

          <div className="insc-field">
            <label className="insc-label" htmlFor="email">
              Adresse courriel <span className="insc-required">*</span>
            </label>
            <input
              id="email" name="email" type="email"
              className={`insc-input${visibleError("email") ? " insc-input-error" : ""}`}
              placeholder="exemple@uqo.ca"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="email"
              maxLength={254}
            />
            {visibleError("email") && <p className="insc-field-error">{visibleError("email")}</p>}
          </div>

          <div className="insc-field">
            <label className="insc-label" htmlFor="password">
              Mot de passe <span className="insc-required">*</span>
            </label>
            <input
              id="password" name="password" type="password"
              className={`insc-input${visibleError("password") ? " insc-input-error" : ""}`}
              placeholder="Min. 8 car., majuscule, chiffre, symbole"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="new-password"
              maxLength={128}
            />
            {visibleError("password") && <p className="insc-field-error">{visibleError("password")}</p>}
            <PasswordChecklist value={form.password} />
          </div>

          <div className="insc-field">
            <label className="insc-label" htmlFor="confirmPassword">
              Confirmer le mot de passe <span className="insc-required">*</span>
            </label>
            <input
              id="confirmPassword" name="confirmPassword" type="password"
              className={`insc-input${visibleError("confirmPassword") ? " insc-input-error" : ""}`}
              placeholder="Répétez votre mot de passe"
              value={form.confirmPassword}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="new-password"
              maxLength={128}
            />
            {visibleError("confirmPassword") && <p className="insc-field-error">{visibleError("confirmPassword")}</p>}
          </div>

          <button type="submit" className="insc-btn-primary" disabled={loading}>
            {loading ? "Inscription en cours…" : "S'inscrire"}
          </button>

        </form>

        <p className="insc-login-link">
          Déjà un compte ? <Link to="/login">Se connecter</Link>
        </p>

      </div>
    </div>
  );
}