import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import { useAuth } from "../contexts/AuthContext";
import { apiPost } from "../api/apiClient.js";
import { ErrorAlert } from "../components/common/ErrorAlert.jsx";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email,                  setEmail]                  = useState("");
  const [password,               setPassword]               = useState("");
  const [error,                  setError]                  = useState("");
  const [emailValidationError,   setEmailValidationError]   = useState("");
  const [passwordValidationError,setPasswordValidationError] = useState("");

  const validate = () => {
    let valid = true;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      setEmailValidationError("Veuillez remplir le champ Email");
      valid = false;
    } else if (!emailRegex.test(email)) {
      setEmailValidationError("Email incorrect");
      valid = false;
    } else {
      setEmailValidationError("");
    }

    if (!password) {
      setPasswordValidationError("Veuillez remplir le champ Mot de passe");
      valid = false;
    } else {
      setPasswordValidationError("");
    }

    return valid;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setError("");

    const result = await apiPost("/api/auth/login/", {
      email:    email.trim().toLowerCase(),
      password,
    });

    if (result.error) {
      setError(result.error);
      return;
    }

    if (result.data?.user && result.data?.access) {
      login(result.data.user, result.data.access, result.data.refresh);
      setEmailValidationError("");
      setPasswordValidationError("");

      const role      = String(result.data.user.role || "").toUpperCase();
      const isManager = ["GESTIONNAIRE", "ADMIN"].includes(role);
      navigate(isManager ? "/gestion/demandes" : "/dashboard");
    } else {
      setError("Erreur : données utilisateur ou tokens manquantes.");
    }
  };

  return (
    <div className="container">
      <form className="form" onSubmit={handleSubmit}>
        <h2>Connexion</h2>

        <ErrorAlert message={error} onDismiss={() => setError("")} />

        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {emailValidationError && (
            <p className="error">{emailValidationError}</p>
          )}
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {passwordValidationError && (
            <p className="error" style={{ whiteSpace: "pre-line" }}>
              {passwordValidationError}
            </p>
          )}
        </div>

        <div className="button-container">
          <button type="submit" className="round-button">
            ➜
          </button>
        </div>

        <div className="links">
          <Link to="/inscription">Pas encore de compte ? S'inscrire</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;