import { Link, useParams } from "react-router-dom";
import { mockRequests } from "../../services/mockData";

export default function RequestDetail() {
  const { id } = useParams();
  const req = mockRequests.find((r) => r.id == id);

  return (
    <div style={{ padding: 24, fontFamily: "system-ui, Arial" }}>
      <h1>Détails de la demande </h1>

      {!req ? (
        <p style={{ color: "crimson" }}>Demande introuvable (ID: {id})</p>
      ) : (
        <div style={{ lineHeight: 1.8 }}>
          <div><b>ID:</b> {req.id}</div>
          <div><b>Titre:</b> {req.titre}</div>
          <div><b>Type:</b> {req.type}</div>
          <div><b>Statut:</b> {req.statut}</div>
          <div><b>Date création:</b> {req.dateCreation}</div>
          <div><b>Dernière modification:</b> {req.dateMaj}</div>
        </div>
      )}

      <div style={{ marginTop: 16 }}>
        <Link to="/dashboard">← Retour au tableau de bord</Link>
      </div>
    </div>
  );
}
