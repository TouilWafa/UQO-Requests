import { Link } from "react-router-dom";
import { mockRequests } from "../../services/mockData";
import "./Dashboard.css";
import CreateRequest from '../../components/CreateRequest';
import { useState } from 'react';

function statusUI(statut) {
  let dot = "#94a3b8"; 
  const s = (statut || "").toLowerCase();

  if (s.includes("soumis")) dot = "#16a34a";
  if (s.includes("validation")) dot = "#f59e0b";
  if (s.includes("brouillon")) dot = "#64748b";

  return { dot };
}

const countByStatus = (items, keyword) =>
  items.filter((x) => (x.statut || "").toLowerCase().includes(keyword)).length;

export default function Dashboard() {
  const total = mockRequests.length;
  const soumise = countByStatus(mockRequests, "soumis");
  const enValidation = countByStatus(mockRequests, "validation");
  const brouillon = countByStatus(mockRequests, "brouillon");

  return (
    
    <div className="u3-page">
      <div className="u3-container">

        <div className="u3-header">
          
            <h1 className="u3-title">
              {isManager ? "Tableau de bord – Gestionnaire" : "Tableau de bord"}</h1>

        </div>


        <div className="u3-card">
          <div className="u3-toolbar">
            <div className="u3-meta">
              {isManager ? "Toutes les demandes" : "Mes demandes"}</div>
          </div>

          <div className="u3-stats">
            <div className="u3-stat">
              <div className="u3-statLabel">Total</div>
              <div className="u3-statValue">{total}</div>
            </div>

            <div className="u3-stat">
              <div className="u3-statLabel">Soumises</div>
              <div className="u3-statValue success">{soumise}</div>
            </div>

            <div className="u3-stat">
              <div className="u3-statLabel">En validation</div>
              <div className="u3-statValue warn">{enValidation}</div>
            </div>

            <div className="u3-stat">
              <div className="u3-statLabel">Brouillons</div>
              <div className="u3-statValue muted">{brouillon}</div>
            </div>
          </div>

          {/* section de formulaire */}
          <div className="u3-card" style={{ marginTop: '2rem' }}>
            <div 
              className="u3-toolbar" 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                cursor: 'pointer'
              }}
              onClick={() => setShowForm(!showForm)}
            >
              <div style={{ 
                display: 'flex', 
                alignItems: 'center' 
              }}>
                <span style={{ 
                  marginRight: '10px', 
                  color: 'var(--accent)', 
                  fontSize: '16px' 
                }}>
                  {showForm ? '▼' : '▶'}
                </span>
                <div className="u3-statLabel" style={{ margin: 0 }}>
                  Créer une nouvelle demande
                </div>
              </div>
              <div className="u3-meta" style={{ color: 'var(--muted)' }}>
                {showForm ? 'Cliquez pour masquer' : 'Cliquez pour développer'}
              </div>
            </div>
  
            {/* animation lors de la selection du formulaire */}
            <div style={{
              maxHeight: showForm ? '1000px' : '0',
              overflow: 'hidden',
              transition: 'max-height 0.3s ease-in-out'
            }}>
              {showForm && <CreateRequest />}
            </div>
          </div>

          <div className="u3-tableWrap">
            <table className="u3-table">
              <thead>
                <tr>
                  <th>ID</th>
                  {isManager && <th>Demandeur</th>}
                  <th>Titre</th>
                  <th>Type</th>
                  <th>Statut</th>
                  <th>Date création</th>
                  <th>Dernière modification</th>
                  <th>Action</th>
                 </tr>
              </thead>


              <tbody>
                {visibleRequests.map((req) => {

                  const { dot } = statusUI(req.statut);

                  return (
                    <tr key={req.id}>
                      <td className="u3-id">{req.id}</td>

                       {isManager && (
                      <td>
                       <div>{req.ownerName}</div>
                       <div className="u3-sub">{req.ownerEmail}</div>
                      </td>
                     )}

                      <td>{req.titre}</td>
                      <td>{req.type}</td>
                      <td>
                       <span className="u3-chip">
                       <span className="u3-dot" style={{ background: dot }} />
                     {req.statut}
                       </span>
                      </td>
                      <td>{req.dateCreation}</td>
                      <td>{req.dateMaj}</td>
                      <td>
                        <Link className="u3-link" to={`/demandes/${req.id}`}>
                           Voir détails
                        </Link>
                      </td>
</tr>

                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
