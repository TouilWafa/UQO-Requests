import React, { useState, useEffect } from 'react';
import './Inscription.css';
import { Link, useNavigate } from "react-router-dom";

function Inscription() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const [errors, setErrors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [submitSuccess, setSubmitSuccess] = useState(null);

  useEffect(() => {
    const newErrors = [];

    if (formData.nom && formData.nom.length < 2) newErrors.push('Nom: minimum 2 caractères');
    if (formData.prenom && formData.prenom.length < 2) newErrors.push('Prénom: minimum 2 caractères');

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.push('Email invalide');
    }

    if (formData.password && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]{8,}$/.test(formData.password)) {
      newErrors.push('Mot de passe: 8+ chars, 1 maj, 1 min, 1 chiffre, 1 spécial');
    }

    if (formData.confirmPassword && formData.confirmPassword !== formData.password) {
      newErrors.push('Confirmation ne correspond pas');
    }

    setErrors(newErrors);
    setSubmitError(null);
  }, [formData]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setSubmitError(null);
    setSubmitSuccess(null);
  }

  function formatBackendErrors(data) {
    // Backend renvoie: { "errors": { field: [msg] } }
    if (data?.errors) {
      const flat = [];
      for (const [field, msgs] of Object.entries(data.errors)) {
        if (Array.isArray(msgs)) {
          msgs.forEach(m => flat.push(`${field}: ${m}`));
        } else if (typeof msgs === "string") {
          flat.push(`${field}: ${msgs}`);
        } else {
          // cas rare (dict)
          flat.push(`${field}: erreur`);
        }
      }
      return flat.join(" | ");
    }
    // fallback
    if (data?.detail) return data.detail;
    if (data?.message) return data.message;
    return "Inscription impossible. Vérifiez vos informations.";
  }

  async function handleSubmit(e) {
    e.preventDefault();

    setLoading(true);
    setSubmitError(null);
    setSubmitSuccess(null);

    try {
      if (errors.length > 0) {
        throw new Error("Corrigez les erreurs avant envoi");
      }

      const full_name = `${formData.prenom} ${formData.nom}`.trim();

      const res = await fetch("/api/register/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name,
          email: formData.email,
          password: formData.password,
          password_confirm: formData.confirmPassword,
        }),
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok) {
        const msg = formatBackendErrors(data);
        setSubmitError(msg);
        return;
      }

      // Succès
      setSubmitSuccess(data?.message || "Inscription réussie.");
      // redirection login après un petit délai pour laisser voir le message
      setTimeout(() => navigate("/login"), 900);

    } catch (error) {
      setSubmitError(error?.message || "Erreur réseau. Réessayez.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-wrapper">
      <div className="inscription-container">
        <h1 className="form-title">Inscription</h1>
        <p className="form-subtitle">Validation + envoi serveur</p>

        {/* Erreurs validation temps réel */}
        {errors.length > 0 && (
          <div className="error-message">
            <strong>Erreurs :</strong>
            <ul style={{ margin: '8px 0 0 0', paddingLeft: '20px' }}>
              {errors.map((error, index) => (
                <li key={index} style={{ fontSize: '13px', lineHeight: '1.4' }}>
                  {error}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Erreur submit serveur */}
        {submitError && (
          <div className="error-message server-error">
            {submitError}
          </div>
        )}

        {/* Succès */}
        {submitSuccess && (
          <div className="success-message">
            {submitSuccess} Redirection vers connexion...
          </div>
        )}

        {loading && <div className="success-message">Enregistrement...</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                className="input-field"
                type="text"
                name="nom"
                placeholder="Nom (2+ chars)"
                value={formData.nom}
                onChange={handleChange}
                autoComplete="family-name"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                className="input-field"
                type="text"
                name="prenom"
                placeholder="Prénom (2+ chars)"
                value={formData.prenom}
                onChange={handleChange}
                autoComplete="given-name"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                className="input-field"
                type="email"
                name="email"
                placeholder="email@exemple.com"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                className="input-field"
                type="password"
                name="password"
                placeholder="Mot de passe sécurisé"
                value={formData.password}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon"></span>
              <input
                className="input-field"
                type="password"
                name="confirmPassword"
                placeholder="Confirmer mot de passe"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn-primary"
            disabled={loading || errors.length > 0}
          >
            S'inscrire
          </button>

          <div className="login-link">
            <Link to="/login">
              <button type="button" className="login-link-btn" disabled={loading}>
                Déjà un compte ?
              </button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Inscription;