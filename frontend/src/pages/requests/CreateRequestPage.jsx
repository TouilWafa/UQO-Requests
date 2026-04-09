import { Link, useNavigate } from "react-router-dom";
import CreateRequest from "../../components/CreateRequest";
import "./CreateRequestPage.css";

export default function CreateRequestPage() {
  const navigate = useNavigate();

  return (
    <div className="cr-page">
      <div className="cr-container">

        <header className="cr-header">
          <div>
            <p className="cr-breadcrumb">Nouvelle demande</p>
            <h1 className="cr-title">Créer une demande</h1>
            <p className="cr-subtitle">
              Soumettez une demande avec les informations essentielles.
            </p>
          </div>
        </header>

        <div className="cr-card">
          <CreateRequest
            onCreated={(created) => navigate(`/demandes/${created.id}`)}
          />
        </div>

        <div className="cr-footer">
          <Link className="btn secondary" to="/dashboard">
            ← Retour au tableau de bord
          </Link>
        </div>

      </div>
    </div>
  );
}