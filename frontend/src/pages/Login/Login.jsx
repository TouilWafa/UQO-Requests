import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { apiPost } from "../../api/apiClient.js";
import { ErrorAlert } from "../../components/common/ErrorAlert.jsx";
import { useAuth } from "../../contexts/AuthContext.jsx";
import "./Login.css";

// ── Validation ───────────────────────────────────────────────────────────────

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateField(name, value) {
  switch (name) {
    case "email":
      if (!value.trim()) return "L'adresse courriel est requise.";
      if (value.length > 254) return "L'adresse courriel est trop longue.";
      if (!EMAIL_REGEX.test(value)) return "L'adresse courriel est invalide.";
      return "";
    case "password":
      if (!value) return "Le mot de passe est requis.";
      if (value.length > 128) return "Le mot de passe est trop long.";
      return "";
    default:
      return "";
  }
}

function validateAll(values) {
  return Object.fromEntries(
    Object.keys(values).map((k) => [k, validateField(k, values[k])])
  );
}

// ── Component ────────────────────────────────────────────────────────────────

const INITIAL = { email: "", password: "" };

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState(INITIAL);
  const [touched, setTouched] = useState({});
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [loading, setLoading] = useState(false);

  const visibleError = (name) => (touched[name] ? fieldErrors[name] || "" : "");

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setSubmitError("");
    if (touched[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    setFieldErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const allTouched = Object.fromEntries(
      Object.keys(INITIAL).map((k) => [k, true])
    );
    setTouched(allTouched);

    const errs = validateAll(form);
    setFieldErrors(errs);

    if (Object.values(errs).some(Boolean)) return;

    setLoading(true);
    setSubmitError("");

    const result = await apiPost("/api/auth/login/", {
      email: form.email.trim().toLowerCase(),
      password: form.password,
    });

    setLoading(false);

    if (result.error) {
      setSubmitError(result.error);
      return;
    }

    if (!result.data?.user || !result.data?.access) {
      setSubmitError("Erreur : données utilisateur ou tokens manquantes.");
      return;
    }

    login(result.data.user, result.data.access, result.data.refresh);

    const role = String(result.data.user.role || "").toUpperCase();
    const isManager = ["GESTIONNAIRE", "ADMIN"].includes(role);
    navigate(isManager ? "/gestion/demandes" : "/dashboard");
  };

  return (
    <div className="loginx-page">
      <div className="loginx-card">

        {/* ── Home link ── */}
        <Link to="/" className="loginx-home">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Accueil
        </Link>

        <div className="loginx-header">
          <h1 className="loginx-title">Connexion</h1>
          <p className="loginx-subtitle">Accédez à votre compte UQO-Requests.</p>
        </div>

        <ErrorAlert message={submitError} onDismiss={() => setSubmitError("")} />

        <form onSubmit={handleSubmit} noValidate>
          <div className="loginx-field">
            <label className="loginx-label" htmlFor="email">
              Adresse courriel <span className="loginx-required">*</span>
            </label>
            <input
              id="email"
              name="email"
              type="email"
              className={`loginx-input${visibleError("email") ? " loginx-input-error" : ""}`}
              placeholder="exemple@uqo.ca"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="email"
              maxLength={254}
            />
            {visibleError("email") && (
              <p className="loginx-field-error">{visibleError("email")}</p>
            )}
          </div>

          <div className="loginx-field">
            <label className="loginx-label" htmlFor="password">
              Mot de passe <span className="loginx-required">*</span>
            </label>
            <input
              id="password"
              name="password"
              type="password"
              className={`loginx-input${visibleError("password") ? " loginx-input-error" : ""}`}
              placeholder="Votre mot de passe"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              autoComplete="current-password"
              maxLength={128}
            />
            {visibleError("password") && (
              <p className="loginx-field-error">{visibleError("password")}</p>
            )}
          </div>

          <button type="submit" className="loginx-btn-primary" disabled={loading}>
            {loading ? "Connexion en cours…" : "Se connecter"}
          </button>
        </form>

        <p className="loginx-signup-link">
          Pas encore de compte ? <Link to="/inscription">S'inscrire</Link>
        </p>
      </div>
    </div>
  );
}