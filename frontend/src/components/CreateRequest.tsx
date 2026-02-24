// CreateRequest.tsx 

import React, { useState } from "react";
import { createRequest } from "../api/requests"; 

const CreateRequest: React.FC<{ onCreated?: (created: any) => void }> = ({ onCreated }) => {
  const [titre, setTitre] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState("Logiciel");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!titre.trim()) newErrors.titre = "Le titre est requis";
    else if (titre.trim().length < 3) newErrors.titre = "Le titre doit contenir au moins 3 caractères";

    if (!description.trim()) newErrors.description = "La description est requise";
    else if (description.trim().length < 10)
      newErrors.description = "La description doit contenir au moins 10 caractères";

    const typesValidesUI = ["Logiciel", "Approvisionnement", "Remboursement", "Bibliothèque"];
    if (!typesValidesUI.includes(type)) newErrors.type = "Type invalide";

    setErrors(newErrors);

    if (Object.keys(newErrors).length !== 0) {
      setStatus("error");
      setMessage("");
      return;
    }

    setIsSubmitting(true);
    setStatus("idle");
    setMessage("");

    // UI type -> Backend type (match your backend enum: MATERIEL/LOGICIEL/AUTRE)
    const typeToApi: Record<string, "LOGICIEL" | "MATERIEL" | "AUTRE"> = {
      Logiciel: "LOGICIEL",
      Approvisionnement: "MATERIEL",
      Remboursement: "AUTRE",
      Bibliothèque: "AUTRE",
    };

    try {
      const created = await createRequest({
        title: titre.trim(),
        description: description.trim(),
        type: typeToApi[type] || "AUTRE",
      });

      setStatus("success");
      setMessage("Demande créée.");
      setTitre("");
      setDescription("");
      setType("Logiciel");
      setErrors({});
      onCreated?.(created);
    } catch (err: any) {
      setStatus("error");
      setMessage(err?.message || "Erreur lors de la création.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={{ padding: "24px" }}>
      {status === "success" && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            marginBottom: "20px",
            borderRadius: "8px",
            backgroundColor: "#d4edda",
            color: "#155724",
            border: "1px solid #c3e6cb",
            fontSize: "0.95rem",
          }}
        >
          {message}
        </div>
      )}

      {status === "error" && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            marginBottom: "20px",
            borderRadius: "8px",
            backgroundColor: "#f8d7da",
            color: "#721c24",
            border: "1px solid #f5c6cb",
            fontSize: "0.95rem",
          }}
        >
          {message || "Veuillez corriger les champs en rouge"}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
        <div>
          <div className="u3-statLabel" style={{ marginBottom: "8px" }}>
            Titre *
            {errors.titre && (
              <span style={{ color: "#dc3545", marginLeft: "8px", fontWeight: "normal" }}>{errors.titre}</span>
            )}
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
            style={{
              width: "100%",
              padding: "12px 16px",
              border: `1px solid ${errors.titre ? "#dc3545" : "var(--border)"}`,
              borderRadius: "8px",
              fontSize: "1rem",
              fontFamily: "inherit",
              background: "var(--card)",
              color: "var(--text)",
              opacity: isSubmitting ? 0.6 : 1,
              cursor: isSubmitting ? "not-allowed" : "text",
            }}
          />
        </div>

        <div>
          <div className="u3-statLabel" style={{ marginBottom: "8px" }}>
            Description *
            {errors.description && (
              <span style={{ color: "#dc3545", marginLeft: "8px", fontWeight: "normal" }}>
                {errors.description}
              </span>
            )}
          </div>
          <textarea
            value={description}
            onChange={(e) => {
              setDescription(e.target.value);
              if (errors.description) setErrors({ ...errors, description: "" });
              setStatus("idle");
              setMessage("");
            }}
            placeholder="Décrivez votre demande en détail"
            disabled={isSubmitting}
            rows={4}
            style={{
              width: "100%",
              padding: "12px 16px",
              border: `1px solid ${errors.description ? "#dc3545" : "var(--border)"}`,
              borderRadius: "8px",
              fontSize: "1rem",
              fontFamily: "inherit",
              background: "var(--card)",
              color: "var(--text)",
              resize: "vertical",
              opacity: isSubmitting ? 0.6 : 1,
              cursor: isSubmitting ? "not-allowed" : "text",
            }}
          />
        </div>

        <div>
          <div className="u3-statLabel" style={{ marginBottom: "8px" }}>
            Type *
            {errors.type && (
              <span style={{ color: "#dc3545", marginLeft: "8px", fontWeight: "normal" }}>{errors.type}</span>
            )}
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
            style={{
              width: "100%",
              padding: "12px 16px",
              border: `1px solid ${errors.type ? "#dc3545" : "var(--border)"}`,
              borderRadius: "8px",
              fontSize: "1rem",
              fontFamily: "inherit",
              background: "var(--card)",
              color: "var(--text)",
              opacity: isSubmitting ? 0.6 : 1,
              cursor: isSubmitting ? "not-allowed" : "pointer",
            }}
          >
            <option value="Logiciel">Logiciel</option>
            <option value="Approvisionnement">Approvisionnement</option>
            <option value="Remboursement">Remboursement</option>
            <option value="Bibliothèque">Bibliothèque</option>
          </select>
        </div>

        <div
          style={{
            display: "flex",
            gap: "16px",
            marginTop: "24px",
            paddingTop: "20px",
            borderTop: "1px solid var(--border)",
          }}
        >
          <button
            type="submit"
            className="u3-link"
            disabled={isSubmitting}
            style={{
              flex: 1,
              padding: "12px 24px",
              fontSize: "1rem",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              opacity: isSubmitting ? 0.6 : 1,
            }}
          >
            {isSubmitting ? "Création…" : "Créer la demande"}
          </button>

          <button
            type="button"
            onClick={() => {
              setTitre("");
              setDescription("");
              setType("Logiciel");
              setErrors({});
              setStatus("idle");
              setMessage("");
            }}
            disabled={isSubmitting}
            style={{
              flex: 1,
              padding: "12px 24px",
              background: "var(--muted)",
              color: "white",
              border: "none",
              borderRadius: "8px",
              fontSize: "1rem",
              fontFamily: "inherit",
              cursor: isSubmitting ? "not-allowed" : "pointer",
              opacity: isSubmitting ? 0.6 : 1,
            }}
          >
            Réinitialiser
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateRequest;