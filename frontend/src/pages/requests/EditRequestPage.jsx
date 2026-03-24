import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { apiGet, apiPut } from "../../api/apiClient.js";
import { ErrorAlert } from "../../components/common/ErrorAlert.jsx";

const normalizeRole = (role) => String(role || "").toUpperCase();

export default function EditRequestPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("currentUser") || "null");
    } catch {
      return null;
    }
  }, []);

  const [form, setForm] = useState({ title: "", description: "", type: "LOGICIEL", status: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    (async () => {
      setLoading(true);
      setError("");

      const result = await apiGet(`/api/requests/${id}/`);
      if (!active) return;

      if (result.error) {
        setError(result.error);
      } else {
        setForm({
          title: result.data.title || "",
          description: result.data.description || "",
          type: result.data.type || "LOGICIEL",
          status: result.data.status || "",
        });
      }

      setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const canEdit =
    currentUser &&
    !["GESTIONNAIRE", "ADMIN"].includes(normalizeRole(currentUser.role)) &&
    form.status === "SOUMISE";

  if (loading) {
    return (
      <div className="page-wrapper">
        <div className="request-detail-container">
          <h1 className="page-title">Modification de la demande</h1>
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
            <p className="request-id">Demande #{id}</p>
            <h1 className="request-title">Modifier la demande</h1>
            <p className="request-subtitle">Les demandeurs peuvent modifier une demande tant qu'elle est soumise.</p>
          </div>
        </header>

        <section className="card">
          <ErrorAlert message={error} onDismiss={() => setError("")} />

          {!canEdit ? (
            <p className="muted">Cette demande n'est plus modifiable par l'utilisateur courant.</p>
          ) : (
            <form
              className="status-change-form"
              onSubmit={async (event) => {
                event.preventDefault();
                setSaving(true);
                setError("");

                const result = await apiPut(`/api/requests/${id}/edit/`, {
                  title: form.title,
                  description: form.description,
                  type: form.type,
                });

                setSaving(false);

                if (result.error) {
                  setError(result.error);
                  return;
                }

                navigate(`/demandes/${id}`);
              }}
            >
              <input
                className="input status-comment"
                value={form.title}
                onChange={(event) => setForm((prev) => ({ ...prev, title: event.target.value }))}
                placeholder="Titre"
              />
              <textarea
                className="input status-comment"
                rows={5}
                value={form.description}
                onChange={(event) => setForm((prev) => ({ ...prev, description: event.target.value }))}
                placeholder="Description"
              />
              <select
                className="status-select"
                value={form.type}
                onChange={(event) => setForm((prev) => ({ ...prev, type: event.target.value }))}
              >
                <option value="LOGICIEL">Logiciel</option>
                <option value="MATERIEL">Materiel</option>
                <option value="REMBOURSEMENT">Remboursement</option>
                <option value="AUTRE">Autre</option>
              </select>
              <button className="btn primary status-apply" disabled={saving}>
                {saving ? "Enregistrement..." : "Enregistrer"}
              </button>
            </form>
          )}
        </section>

        <div className="footer-actions">
          <Link className="btn secondary" to={`/demandes/${id}`}>
            Retour au detail
          </Link>
        </div>
      </div>
    </div>
  );
}
