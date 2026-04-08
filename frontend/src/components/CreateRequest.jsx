import { useState } from "react";
import { createRequest } from "../api/requests";
import "./CreateRequest.css";

const TYPE_OPTIONS = [
  { value: "LOGICIEL",      label: "Logiciel"      },
  { value: "MATERIEL",      label: "Matériel"      },
  { value: "REMBOURSEMENT", label: "Remboursement" },
  { value: "AUTRE",         label: "Autre"         },
];

export default function CreateRequest({ onCreated }) {
  const [form,        setForm]        = useState({ titre: "", description: "", type: "LOGICIEL" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState("");
  const [submitting,  setSubmitting]  = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.titre.trim())
      errs.titre = "Le titre est obligatoire.";
    else if (form.titre.trim().length < 3)
      errs.titre = "Minimum 3 caractères.";

    if (!form.description.trim())
      errs.description = "La description est obligatoire.";
    else if (form.description.trim().length < 10)
      errs.description = "Minimum 10 caractères.";

    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
    setSubmitError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      return;
    }
    setSubmitting(true);
    setSubmitError("");
    try {
      const created = await createRequest({
        title:       form.titre.trim(),
        description: form.description.trim(),
        type:        form.type,
      });
      if (onCreated) onCreated(created);
    } catch (err) {
      setSubmitError(err?.message || "Erreur lors de la création.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="create-form">

      {submitError && (
        <div className="create-alert error" role="alert">
          {submitError}
        </div>
      )}

      {/* Titre */}
      <div className="create-field">
        <label className="create-label" htmlFor="titre">
          Titre <span className="create-required">*</span>
        </label>
        <input
          id="titre"
          name="titre"
          type="text"
          className={`create-input${fieldErrors.titre ? " input-error" : ""}`}
          placeholder="Titre de la demande"
          value={form.titre}
          onChange={handleChange}
          disabled={submitting}
          autoComplete="off"
        />
        {fieldErrors.titre && (
          <p className="create-field-error">{fieldErrors.titre}</p>
        )}
      </div>

      {/* Description */}
      <div className="create-field">
        <label className="create-label" htmlFor="description">
          Description <span className="create-required">*</span>
        </label>
        <textarea
          id="description"
          name="description"
          rows={5}
          className={`create-textarea${fieldErrors.description ? " input-error" : ""}`}
          placeholder="Décrivez votre demande en détail (contexte, besoin, urgence…)"
          value={form.description}
          onChange={handleChange}
          disabled={submitting}
        />
        {fieldErrors.description && (
          <p className="create-field-error">{fieldErrors.description}</p>
        )}
      </div>

      {/* Type */}
      <div className="create-field">
        <label className="create-label" htmlFor="type">
          Type <span className="create-required">*</span>
        </label>
        <select
          id="type"
          name="type"
          className="create-select"
          value={form.type}
          onChange={handleChange}
          disabled={submitting}
        >
          {TYPE_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      {/* Actions */}
      <div className="create-actions">
        <button
          type="button"
          className="create-btn-secondary"
          disabled={submitting}
          onClick={() => {
            setForm({ titre: "", description: "", type: "LOGICIEL" });
            setFieldErrors({});
            setSubmitError("");
          }}
        >
          Réinitialiser
        </button>
        <button
          type="submit"
          className="create-btn-primary"
          disabled={submitting}
        >
          {submitting ? "Envoi en cours…" : "Soumettre la demande"}
        </button>
      </div>

    </form>
  );
}