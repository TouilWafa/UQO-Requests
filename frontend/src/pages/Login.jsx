import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css"; 
import { saveAuthSession } from "../utils/auth";
function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState("");
  const [errorPassword, setErrorPassword] = useState("");

  const validate = () => {
    let valid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!email) {
      setErrorEmail("Veuillez remplir le champ Email");
      valid = false;
    } else if (!emailRegex.test(email)) {
      setErrorEmail("Email incorrect");
      valid = false;
    } else {
      setErrorEmail("");
    }

    if (!password) {
      setErrorPassword("Veuillez remplir le champ Mot de passe");
      valid = false;
    } else {
      setErrorPassword("");
    }

    return valid;
  };

    const handleSubmit = async (e) => { 
    e.preventDefault();
    if (!validate()) return;
    try {
      const res = await fetch("http://localhost:8000/api/auth/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          password,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok) {
        const msg =
          (data?.errors && Object.values(data.errors).flat().join(" ")) ||
          data?.detail ||
          "Email ou mot de passe incorrect";
        setErrorPassword(msg);
        return;
      }

      // Sauvegarde uniquement les infos utilisateur
      // Les tokens sont stockés dans les cookies HttpOnly (géré côté serveur)
      if (data?.user) {
        saveAuthSession({
          user: data.user,
        });
        
        setErrorEmail("");
        setErrorPassword("");
        navigate("/dashboard");
      } else {
        setErrorPassword("Erreur: données utilisateur manquantes");
      }
    } catch {
      setErrorPassword("Erreur réseau. Réessayez.");
    }
    }


  return (
    <div className="container">
      <form className="form" onSubmit={handleSubmit}>
        <h2>Connexion</h2>

        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errorEmail && <p className="error">{errorEmail}</p>}
        </div>

        <div className="input-group">
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errorPassword && (
            <p className="error" style={{ whiteSpace: "pre-line" }}>
              {errorPassword}
            </p>
          )}
        </div>

        <div className="button-container">
          <button type="submit" className="round-button">
            ➜
          </button>
        </div>

        <div className="links">
          <Link to="/inscription">Pas encore de compte ? S’inscrire</Link>
        </div>
      </form>
    </div>
  );
}

export default Login;
