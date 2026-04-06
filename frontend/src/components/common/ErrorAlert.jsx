import "./ErrorAlert.css";

export function ErrorAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="alert alert-error" role="alert">
      <div className="alert-content">
        <span className="alert-icon">⚠</span>
        <span className="alert-message">{message}</span>
      </div>
      {onDismiss && (
        <button
          className="alert-close"
          onClick={onDismiss}
          aria-label="Fermer"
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
    <div className="alert alert-success" role="status">
      <div className="alert-content">
        <span className="alert-icon">✓</span>
        <span className="alert-message">{message}</span>
      </div>
      {onDismiss && (
        <button
          className="alert-close"
          onClick={onDismiss}
          aria-label="Fermer"
        >
          ✕
        </button>
      )}
    </div>
  );
}

export function InfoAlert({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div className="alert alert-info" role="status">
      <div className="alert-content">
        <span className="alert-icon">ℹ</span>
        <span className="alert-message">{message}</span>
      </div>
      {onDismiss && (
        <button
          className="alert-close"
          onClick={onDismiss}
          aria-label="Fermer"
        >
          ✕
        </button>
      )}
    </div>
  );
}