import React, { useState } from "react";
import "./Login.css";// importation de le feuille de style
import { Link } from "react-router-dom";
import { mockUsers } from "../services/mockUsers";

function App() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState("");
  const [errorPassword, setErrorPassword] = useState("");

  const validate = () => {
    let valid = true;

    // Regex pour email et mot de passe
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; 
    const passwordRegex = /^(?=.*[A-Z])(?=.*\d).{8,}$/;// 8 caractères avec au moins une majuscule un chiffre et un caractère spécial

    // Validation Email
    if (!email) {
      setErrorEmail("Veuillez remplir le champ Email"); // erreur si le champ email est vide
      valid = false;
    } else if (!emailRegex.test(email)) {
      setErrorEmail("Email incorrect");// erreur si l'email ne respecte pas le format imposé
      valid = false;
    } else {
      setErrorEmail("");
    }

    // Validation Mot de passe
    if (!password) {
      setErrorPassword("Veuillez remplir le champ Mot de passe"); // erreur si le champ mot de passe est vide
      valid = false;
    } else if (!passwordRegex.test(password)) {
      setErrorPassword("Mot de passe incorrect"); // erreur si le mot de passe ne respecte pas le format imposé
      valid = false;
    } else {
      setErrorPassword("");
    }

    return valid;
  };

  // si l'utilisateur soumet le formulaire avec tous les champs valides (ultimement il sera redirigé vers le tableau de bord de notre application) 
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
};

// formatage du formulaire
  return (
    <div className="container">
      <form className="form" onSubmit={handleSubmit}>
        <h2>Connexion</h2>

        {/* Email */}
        <div className="input-group">
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          {errorEmail && <p className="error">{errorEmail}</p>}
        </div>

        {/* Mot de passe */}
        <div className="input-group">
          <input
            type="password"
            placeholder="Mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {errorPassword && <p className="error">{errorPassword}</p>}
        </div>

        {/* Bouton rond */}
        <div className="button-container">
          <button type="submit" className="round-button">
            ➜
          </button>
        </div>

        {/* Lien S'inscrire (redirection vers la page d'inscription) */}
        <div className="links">
          
          <Link to="/inscription">Pas encore de compte ? S’inscrire</Link>
        </div>
      </form>
    </div>
  );
}

export default App;





/*import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <div>
        <a href="https://vite.dev" target="_blank">
          <img src={viteLogo} className="logo" alt="Vite logo" />
        </a>
        <a href="https://react.dev" target="_blank">
          <img src={reactLogo} className="logo react" alt="React logo" />
        </a>
      </div>
      <h1>Vite + React</h1>
      <div className="card">
        <button onClick={() => setCount((count) => count + 1)}>
          count is {count}
        </button>
        <p>
          Edit <code>src/App.jsx</code> and save to test HMR
        </p>
      </div>
      <p className="read-the-docs">
        Click on the Vite and React logos to learn more
      </p>
    </>
  )
}

export default App
*/
