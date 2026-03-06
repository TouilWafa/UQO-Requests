// frontend/src/api/requests.js
//
// Note d'intégration:
// - L'API backend est appelée en direct via API_BASE.
// - L'authentification utilise des cookies HttpOnly (access/refresh).
// - Chaque requête inclut `credentials: "include"` pour envoyer les cookies.

const API_BASE = import.meta.env?.VITE_API_BASE_URL || "http://localhost:8000";

/**
 * Construit les headers pour les requêtes API.
 * Les tokens JWT sont automatiquement envoyés dans les cookies HttpOnly.
 */
function buildHeaders(extra = {}) {
  const headers = {
    "Content-Type": "application/json",
    ...extra,
  };

  return headers;
}

function formatDate(isoString) {
  if (!isoString) return "";
  const d = new Date(isoString);

  return d.toLocaleString("fr-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function adaptRequest(apiReq) {
  return {
    id: apiReq.id,
    titre: apiReq.title,
    description: apiReq.description,
    type: apiReq.type,
    statut: apiReq.status,
    dateCreation: formatDate(apiReq.created_at),
    dateMaj: formatDate(apiReq.updated_at),
    requesterEmail: apiReq.owner,
    requester: apiReq.owner,
    documents: apiReq.documents || [],
    commentaires: Array.isArray(apiReq.commentaires) ? apiReq.commentaires : [],
    historique: apiReq.historique || [],
  };
}

/**
 * Liste les demandes.
 * `role` est conservé pour compatibilité d'appel, même s'il n'est pas utilisé ici.
 */
export async function listRequests({ role } = {}) {
  const url = new URL(`${API_BASE}/api/requests/`);

  const headers = buildHeaders();
  delete headers["Content-Type"];  

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: headers,
    credentials: "include",
  });

  const data = await res.json().catch(() => []);

  if (!res.ok) {
    const msg = (data && data.detail) || "Erreur lors du chargement.";
    throw new Error(msg);
  }

  const arr = Array.isArray(data) ? data : [];
  return arr.map(adaptRequest);
}

export async function getRequest(id) {
  const url = `${API_BASE}/api/requests/${id}/`;

  const headers = buildHeaders();
  delete headers["Content-Type"];

  const res = await fetch(url, {
    method: "GET",
    headers,
    credentials: "include",
  });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    throw new Error((data && data.detail) || "Erreur lors du chargement des détails.");
  }
  return adaptRequest(data);
}


/**
 * Crée une nouvelle demande.
 */
export async function createRequest(payload) {
  const res = await fetch(`${API_BASE}/api/requests/`, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(payload),
    credentials: "include",
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg =
      (data && data.detail) ||
      (data && Object.values(data).flat().join(" ")) ||
      "Erreur lors de la création.";
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return adaptRequest(data); 
}


/**
 * Change le statut d'une demande.
 */
export async function changeStatus(id, payload) {
  const res = await fetch(`${API_BASE}/api/requests/${id}/status/`, {
    method: "PATCH",
    headers: buildHeaders(),
    body: JSON.stringify(payload),
    credentials: "include",
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const msg =
      (data && data.detail) ||
      (data && Object.values(data).flat().join(" ")) ||
      "Erreur changement statut.";
    throw new Error(msg);
  }

  return adaptRequest(data);
}