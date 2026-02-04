import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css"; 
import { mockUsers } from "../services/mockUsers";
function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState("");
  const [errorPassword, setErrorPassword] = useState("");

  const validate = () => {
    let valid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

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
    } else if (!passwordRegex.test(password)) {
      setErrorPassword(
        "Le mot de passe doit contenir au moins :\n" +
        "- 8 caractères\n" +
        "- 1 lettre majuscule\n" +
        "- 1 chiffre\n" +
        "- 1 caractère spécial (ex: !@#$%^&*)"
      );
      valid = false;
    } else {
      setErrorPassword("");
    }

    return valid;
  };

    const handleSubmit = (e) => { 
    e.preventDefault();
    if (!validate()) return;
    const user = mockUsers.find(
      (u) => u.email.trim().toLowerCase() === email.trim().toLowerCase() && u.motDePasse === password
    );
    if (!user) {
      setErrorPassword("Email ou mot de passe incorrect");
      return;
    }
    const publicUser = { email: user.email, nom: user.nom, role: user.role };

    localStorage.setItem("currentUser", JSON.stringify(publicUser));
    setErrorEmail("");
    setErrorPassword("");

  // Redirection vers le tableau de bord
  window.location.href = "/dashboard";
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
