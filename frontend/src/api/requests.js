// frontend/src/api/requests.js

const API_BASE = import.meta.env?.VITE_API_BASE_URL || "http://127.0.0.1:8000";

function getCurrentUser() {
  try {
    return JSON.parse(localStorage.getItem("currentUser") || "null");
  } catch {
    return null;
  }
}

function buildHeaders(extra = {}) {
  const u = getCurrentUser();

  const headers = {
    "Content-Type": "application/json",
    ...extra,
  };

  const uid = u?.id ?? u?.user_id ?? u?.userId ?? u?.pk;
  if (uid) headers["X-USER-ID"] = String(uid);
  if (u?.role) headers["X-ROLE"] = String(u.role).toUpperCase();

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

export async function listRequests({ role } = {}) {
  const url = new URL(`${API_BASE}/api/requests/`);
  if (role) url.searchParams.set("role", role);

  const headers = buildHeaders();
  delete headers["Content-Type"];  

  const res = await fetch(url.toString(), {
    method: "GET",
    headers: headers,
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

  const res = await fetch(url, { method: "GET", headers });
  const data = await res.json().catch(() => null);

  if (!res.ok) throw new Error((data && data.detail) || "Erreur lors du chargement des détails.");
  return adaptRequest(data);
}


export async function createRequest(payload) {
  const res = await fetch(`${API_BASE}/api/requests/`, {
    method: "POST",
    headers: buildHeaders(),
    body: JSON.stringify(payload),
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


export async function changeStatus(id, payload) {
  const res = await fetch(`${API_BASE}/api/requests/${id}/status/`, {
    method: "PATCH",
    headers: buildHeaders(),
    body: JSON.stringify(payload),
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