import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import { apiGet, apiPatch } from "../../api/apiClient.js";
import { ErrorAlert, SuccessAlert } from "../../components/common/ErrorAlert.jsx";
import "../requests/RequestDetailPage.css";

export default function ProfilePage() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ first_name: "", last_name: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [meta, setMeta] = useState({ email: "", matricule: "", role: "" });

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError("");
      const result = await apiGet("/api/users/profile/");

      if (!active) return;

      if (result.error) {
        setError(result.error);
      } else {
        setForm({
          first_name: result.data.first_name || "",
          last_name: result.data.last_name || "",
        });
        setMeta({
          email: result.data.email || "",
          matricule: result.data.matricule || "",
          role: result.data.role || "",
        });
      }

      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="request-detail-container">
          <h1 className="page-title">Profil utilisateur</h1>
          <div className="card empty-state-card">Chargement...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper">
      <div className="request-detail-container">
        <header className="request-header">
          <div>
            <p className="request-id">Mon compte</p>
            <h1 className="request-title">Profil utilisateur</h1>
            <p className="request-subtitle">
              Consultez et mettez a jour vos informations personnelles.
            </p>
          </div>
        </header>

        <ErrorAlert message={error} onDismiss={() => setError("")} />
        <SuccessAlert message={success} onDismiss={() => setSuccess("")} />

        <div className="grid-2">
          <section className="card">
            <h2 className="section-title">Informations du compte</h2>
            <dl className="meta-list">
              <div className="meta-row">
                <dt>Email</dt>
                <dd>{meta.email || "N/A"}</dd>
              </div>
              <div className="meta-row">
                <dt>Matricule</dt>
                <dd>{meta.matricule || "N/A"}</dd>
              </div>
              <div className="meta-row">
                <dt>Role</dt>
                <dd>{meta.role || "N/A"}</dd>
              </div>
            </dl>
          </section>

          <section className="card">
            <h2 className="section-title">Modifier le profil</h2>
            <form
              className="status-change-form"
              onSubmit={async (event) => {
                event.preventDefault();
                setSaving(true);
                setError("");
                setSuccess("");

                const result = await apiPatch("/api/users/profile/", form);
                setSaving(false);

                if (result.error) {
                  setError(result.error);
                  return;
                }

                setSuccess("Profil mis a jour.");
              }}
            >
              <input
                className="input status-comment"
                placeholder="Prenom"
                value={form.first_name}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    first_name: event.target.value,
                  }))
                }
              />

              <input
                className="input status-comment"
                placeholder="Nom"
                value={form.last_name}
                onChange={(event) =>
                  setForm((prev) => ({
                    ...prev,
                    last_name: event.target.value,
                  }))
                }
              />

              <button className="btn primary status-apply" disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </form>
          </section>
        </div>

        {/* Bouton retour tableau de bord */}
        <div style={{ marginTop: "30px", textAlign: "center" }}>
          <button
            className="btn primary"
            onClick={() => navigate("/dashboard")}
          >
            Retour au tableau de bord
          </button>
        </div>
      </div>
    </div>
  );
}