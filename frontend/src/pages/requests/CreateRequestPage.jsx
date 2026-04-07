import { Link, useNavigate } from "react-router-dom";

import CreateRequest from "../../components/CreateRequest";

export default function CreateRequestPage() {
  const navigate = useNavigate();

  return (
    <div className="page-wrapper">
      <div className="request-detail-container">
        <header className="request-header">
          <div>
            <p className="request-id">Nouvelle demande</p>
            <h1 className="request-title">Creer une demande</h1>
            <p className="request-subtitle">Soumettez une demande avec les informations essentielles.</p>
          </div>
        </header>

        <section className="card">
          <CreateRequest
            onCreated={(created) => {
              navigate(`/demandes/${created.id}`);
            }}
          />
        </section>

        <div className="footer-actions">
          <Link className="btn secondary" to="/dashboard">
            Retour au tableau de bord
          </Link>
        </div>
      </div>
    </div>
  );
}
