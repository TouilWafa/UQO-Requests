import React, { useState } from 'react';
import './Inscription.css'; 

function Inscription() {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

//Fonction nous permettant de mettre l'état de la variable à jour à chaque saisie
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  }

//Fonction pour empêcher le chargement automatique de la page et gère l'envoi les données
  function handleSubmit(e) {
    e.preventDefault();
    
    console.log("Données envoyées :", formData);
    alert("Bienvenue " + formData.prenom + " !");
  }

//Interface Utilisateur, le rendu qu'on aura sur la page
  return (
    <div className="page-container"> 
      <div className="inscription-container">
        <h2 style={{ textAlign: 'center', marginBottom: '20px' }}>Inscription</h2>
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nom">Nom :</label>
            <input className="input-field" type="text" name="nom" 
            value={formData.nom} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="prenom">Prénom :</label>
            <input className="input-field" type="text" name="prenom" 
            value={formData.prenom}  onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email :</label>
            <input className="input-field" type="email" name="email" 
            value={formData.email} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="password">Mot de passe :</label>
            <input className="input-field" type="password" name="password" 
            value={formData.password} onChange={handleChange} />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirmation :</label>
            <input className="input-field" type="password" name="confirmPassword" 
            value={formData.confirmPassword} onChange={handleChange} />
          </div>

          <button type="submit" className="btn-primary">S'inscrire</button>
          
          <button type="button" style={{ width: '100%', background: 'none', color: '#1f5fbf',
             border: 'none', cursor: 'pointer', marginTop: '15px' }}>
            Déjà un compte ? Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}

export default Inscription;