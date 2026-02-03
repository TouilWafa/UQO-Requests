import React, { useState } from "react";

import "./Login.css";// importation de le feuille de style
import { Link } from "react-router-dom";
import { mockUsers } from "../services/mockUsers";


import "./Login.css";
import { useNavigate, Link } from "react-router-dom";



function App() 
  const navigate = useNavigate(); 

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorEmail, setErrorEmail] = useState("");
  const [errorPassword, setErrorPassword] = useState("");

  const validate = () => {
    let valid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
 const passwordRegex = /^(?=.*[A-Z])(?=.*\d)(?=.*[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]).{8,}$/;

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
      setErrorPassword("Mot de passe incorrect");
      valid = false;
    } else {
      setErrorPassword("");
    }

    return valid;
  };

  const handleSubmit = (e) => {
  e.preventDefault();
  if (validate()) {
    
    
    navigate("/dashboard"); 
  }
};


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
          {errorPassword && <p className="error">{errorPassword}</p>}
        </div>

        <div className="button-container">
          <button type="submit" className="round-button">
            ➜
          </button>
        </div>

        <div className="links">
<<<<<<< HEAD
          
          <Link to="/inscription">Pas encore de compte ? S’inscrire</Link>
        </div>
=======
  <Link to="/inscription">Pas encore de compte ? S’inscrire</Link>
</div>

>>>>>>> a6206f2 (Migration TypeScript vers JavaScript + correction routing login/inscription/dashboard)
      </form>
    </div>
  );
}

export default App;
