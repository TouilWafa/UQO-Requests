/**
 * Composant pour afficher les alertes d'erreur
 */
import React from 'react';
import './ErrorAlert.css';

export function ErrorAlert({ message, type = 'error', onDismiss }) {
  if (!message) return null;

  return (
    <div className={`error-alert error-alert--${type}`}>
      <div className="error-alert__content">
        <span className="error-alert__icon">⚠️</span>
        <span className="error-alert__message">{message}</span>
      </div>
      {onDismiss && (
        <button 
          className="error-alert__close"
          onClick={onDismiss}
          aria-label="Fermer l'alerte"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export function SuccessAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="error-alert error-alert--success">
      <div className="error-alert__content">
        <span className="error-alert__icon">✓</span>
        <span className="error-alert__message">{message}</span>
      </div>
      {onDismiss && (
        <button 
          className="error-alert__close"
          onClick={onDismiss}
          aria-label="Fermer l'alerte"
        >
          ✕
        </button>
      )}
    </div>
  );
}
