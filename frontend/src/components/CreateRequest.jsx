import { useState } from "react";

import { createRequest } from "../api/requests";

const REQUEST_TYPE_OPTIONS = [
  { value: "LOGICIEL", label: "Logiciel" },
  { value: "MATERIEL", label: "Materiel" },
  { value: "REMBOURSEMENT", label: "Remboursement" },
  { value: "AUTRE", label: "Autre" },
];

export default function CreateRequest({ onCreated }) {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("LOGICIEL");
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};
    if (!titre.trim()) newErrors.titre = "Le titre est requis";
    else if (titre.trim().length < 3) newErrors.titre = "Le titre doit contenir au moins 3 caracteres";

    if (!description.trim()) newErrors.description = "La description est requise";
    else if (description.trim().length < 10) newErrors.description = "La description doit contenir au moins 10 caracteres";

    if (!REQUEST_TYPE_OPTIONS.some((option) => option.value === type)) {
      newErrors.type = "Type invalide";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length !== 0) {
      setStatus("error");
      setMessage("");
      return;
    }

    setIsSubmitting(true);
    setStatus("idle");
    setMessage("");

    try {
      const created = await createRequest({
        title: titre.trim(),
        description: description.trim(),
        type,
      });

      setStatus("success");
      setMessage("Demande creee.");
      setTitre("");
      setDescription("");
      setType("LOGICIEL");
      setErrors({});
      if (onCreated) onCreated(created);
    } catch (err) {
      setStatus("error");
      setMessage(err?.message || "Erreur lors de la creation.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "24px" }}>
      {status === "success" && <div role="alert" style={successStyle}>{message}</div>}
      {status === "error" && <div role="alert" style={errorStyle}>{message || "Veuillez corriger les champs en rouge"}</div>}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div>
          <div className="u3-statLabel" style={{ marginBottom: "8px" }}>
            Titre *
            {errors.titre && <span style={fieldErrorStyle}>{errors.titre}</span>}
          </div>
          <input
            type="text"
            value={titre}
            onChange={(e) => {
              setTitre(e.target.value);
              if (errors.titre) setErrors({ ...errors, titre: "" });
              setStatus("idle");
              setMessage("");
            }}
            placeholder="Entrez le titre de votre demande"
            disabled={isSubmitting}
            style={inputStyle(errors.titre, isSubmitting)}
          />
        </div>

        <div>
          <div className="u3-statLabel" style={{ marginBottom: "8px" }}>
            Description *
            {errors.description && <span style={fieldErrorStyle}>{errors.description}</span>}
          </div>
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors({ ...errors, description: "" });
              setStatus("idle");
              setMessage("");
            }}
            placeholder="Decrivez votre demande en detail"
            disabled={isSubmitting}
            rows={4}
            style={textareaStyle(errors.description, isSubmitting)}
          />
        </div>

        <div>
          <div className="u3-statLabel" style={{ marginBottom: "8px" }}>
            Type *
            {errors.type && <span style={fieldErrorStyle}>{errors.type}</span>}
          </div>
          <select
            value={type}
            onChange={(e) => {
              setType(e.target.value);
              if (errors.type) setErrors({ ...errors, type: "" });
              setStatus("idle");
              setMessage("");
            }}
            disabled={isSubmitting}
            style={inputStyle(errors.type, isSubmitting)}
          >
            {REQUEST_TYPE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div style={actionsStyle}>
          <button type="submit" className="u3-link" disabled={isSubmitting} style={submitStyle(isSubmitting)}>
            {isSubmitting ? "Creation..." : "Creer la demande"}
          </button>

          <button
            type="button"
            onClick={() => {
              setTitre("");
              setDescription("");
              setType("LOGICIEL");
              setErrors({});
              setStatus("idle");
              setMessage("");
            }}
            disabled={isSubmitting}
            style={resetStyle(isSubmitting)}
          >
            Reinitialiser
          </button>
        </div>
      </form>
    </div>
  );
}

const fieldErrorStyle = { color: "#dc3545", marginLeft: "8px", fontWeight: "normal" };
const successStyle = { padding: "12px 16px", marginBottom: "20px", borderRadius: "8px", backgroundColor: "#d4edda", color: "#155724", border: "1px solid #c3e6cb", fontSize: "0.95rem" };
const errorStyle = { padding: "12px 16px", marginBottom: "20px", borderRadius: "8px", backgroundColor: "#f8d7da", color: "#721c24", border: "1px solid #f5c6cb", fontSize: "0.95rem" };
const actionsStyle = { display: "flex", gap: "16px", marginTop: "24px", paddingTop: "20px", borderTop: "1px solid var(--border)" };
const inputStyle = (hasError, disabled) => ({ width: "100%", padding: "12px 16px", border: `1px solid ${hasError ? "#dc3545" : "var(--border)"}`, borderRadius: "8px", fontSize: "1rem", fontFamily: "inherit", background: "var(--card)", color: "var(--text)", opacity: disabled ? 0.6 : 1, cursor: disabled ? "not-allowed" : "text" });
const textareaStyle = (hasError, disabled) => ({ ...inputStyle(hasError, disabled), resize: "vertical" });
const submitStyle = (disabled) => ({ flex: 1, padding: "12px 24px", fontSize: "1rem", cursor: disabled ? "not-allowed" : "pointer", display: "flex", justifyContent: "center", alignItems: "center", opacity: disabled ? 0.6 : 1 });
const resetStyle = (disabled) => ({ flex: 1, padding: "12px 24px", background: "var(--muted)", color: "white", border: "none", borderRadius: "8px", fontSize: "1rem", fontFamily: "inherit", cursor: disabled ? "not-allowed" : "pointer", opacity: disabled ? 0.6 : 1 });
