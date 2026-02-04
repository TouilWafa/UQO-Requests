
import React, { useState, useEffect } from 'react';





import './Inscription.css'; 
import { Link } from "react-router-dom";


function Inscription() {
  const [formData, setFormData] = useState({
    nom: '',
    prenom: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  
  const [errors, setErrors] = useState({});  // Erreurs array/map ton style
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState(null);

  // TON useEffect validation client (pas d'API)
  useEffect(() => {
    const newErrors = [];
    
    // Nom/prénom
    if (formData.nom.length < 2) newErrors.push('Nom: minimum 2 caractères');
    if (formData.prenom.length < 2) newErrors.push('Prénom: minimum 2 caractères');
    
    // Email regex
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.push('Email invalide');
    }
    // Password regex
    if (formData.password && !/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[a-zA-Z\d@$!%*?&]{8,}$/.test(formData.password)) {
  newErrors.push('Mot de passe: 8+ chars, 1 maj, 1 min, 1 chiffre, 1 spécial');
}
    
   
    
    // Confirm match
    if (formData.confirmPassword && formData.confirmPassword !== formData.password) {
      newErrors.push('Confirmation ne correspond pas');
    }
    
    setErrors(newErrors);
    setSubmitError(null);
  }, [formData]);  // Déclenche à CHAQUE changement

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    setSubmitError(null);
  }

  function handleSubmit(e) {
  e.preventDefault();
  setLoading(true);
  setSubmitError(null);

  try {
    if (errors.length > 0) {
      throw new Error("Corrigez les erreurs avant envoi");
    }

    // Succès frontend only
    setTimeout(() => {
      console.log("Inscription frontend:", formData);
      alert(`✅ Bienvenue ${formData.prenom} ! (Frontend only)`);
      setLoading(false);
    }, 1000);

  } catch (error) {
    setSubmitError(error.message);
    setLoading(false);
  }
}

  return (
    <div className="page-wrapper">
      <div className="inscription-container">
        <h1 className="form-title">Inscription</h1>
        <p className="form-subtitle">Frontend U1.2 - Validation temps réel</p>
        
        {/* TON ERREURS ARRAY/MAP */}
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
        
        {submitError && (
          <div className="error-message server-error">
            ⚠️ {submitError}
          </div>
        )}
        
        {loading && <div className="success-message">🔄 Enregistrement...</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon">👤</span>
              <input 
                className="input-field"
                type="text" 
                name="nom"
                placeholder="Nom (2+ chars)"
                value={formData.nom} 
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon">✏️</span>
              <input 
                className="input-field"
                type="text" 
                name="prenom"
                placeholder="Prénom (2+ chars)"
                value={formData.prenom} 
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon">📧</span>
              <input 
                className="input-field"
                type="email" 
                name="email"
                placeholder="email@exemple.com"
                value={formData.email} 
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon">🔒</span>
              <input 
                className="input-field"
                type="password" 
                name="password"
                placeholder="Mot de passe sécurisé"
                value={formData.password} 
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <div className="input-wrapper">
              <span className="input-icon">🔐</span>
              <input 
                className="input-field"
                type="password" 
                name="confirmPassword"
                placeholder="Confirmer mot de passe"
                value={formData.confirmPassword} 
                onChange={handleChange}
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
            <button type="button" className="login-link-btn">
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
