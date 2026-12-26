const API_BASE = (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/$/, "");
const SESSION_KEY = "pixora_session";

export function captureSessionFromHash() {
  const hash = window.location.hash || "";
  if (!hash.startsWith("#")) return null;
  const params = new URLSearchParams(hash.slice(1));
  const sessionId = params.get("session");
  if (!sessionId) return null;

  try {
    window.localStorage.setItem(SESSION_KEY, sessionId);
  } catch {
    // Ignore storage errors (e.g., strict private mode)
  }

  // Remove session fragment from URL bar immediately for privacy
  const cleanUrl = window.location.pathname + window.location.search;
  window.history.replaceState({}, "", cleanUrl);
  return sessionId;
}

export function getSessionId() {
  try {
    return window.localStorage.getItem(SESSION_KEY) || "";
  } catch {
    return "";
  }
}

export function clearSessionId() {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // Ignore storage errors
  }
}

function authHeaders(extra = {}) {
  const sessionId = getSessionId();
  if (!sessionId) return extra;
  return {
    ...extra,
    Authorization: `Bearer ${sessionId}`,
  };
}

export function getGoogleLoginUrl() {
  return `${API_BASE}/auth/google`;
}

export async function fetchMe() {
  if (!getSessionId()) return null;
  const res = await fetch(`${API_BASE}/api/me`, {
    headers: authHeaders(),
  });
  if (!res.ok) return null;
  const data = await res.json();
  if (!data) {
    clearSessionId();
  }
  return data;
}

export async function logout() {
  const sessionId = getSessionId();
  if (sessionId) {
    await fetch(`${API_BASE}/auth/logout`, {
      method: "POST",
      headers: authHeaders(),
    }).catch(() => {});
  }
  clearSessionId();
  return true;
}

export async function fetchFolders() {
  if (!getSessionId()) return { authRequired: true };
  const res = await fetch(`${API_BASE}/api/folders`, {
    headers: authHeaders(),
  });
  if (res.status === 401) {
    clearSessionId();
    return { authRequired: true };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchPhotos(folderId = "all") {
  if (!getSessionId()) return { authRequired: true };
  const query =
    folderId && folderId !== "all"
      ? `?folderId=${encodeURIComponent(folderId)}`
      : "";
  const res = await fetch(`${API_BASE}/api/photos${query}`, {
    headers: authHeaders(),
  });
  if (res.status === 401) {
    clearSessionId();
    return { authRequired: true };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data?.error === "AUTH_REQUIRED" || data?.error === "Pehla login karo") {
    clearSessionId();
    return { authRequired: true };
  }
  return data;
}

export async function downloadDrivePhoto(photoId, fileName = "pixora-photo.jpg") {
  const res = await fetch(
    `${API_BASE}/api/photos/${encodeURIComponent(photoId)}/download`,
    { headers: authHeaders() }
  );
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const blob = await res.blob();
  const blobUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
}

export async function fetchAdminUsers() {
  if (!getSessionId()) return { authRequired: true };
  const res = await fetch(`${API_BASE}/api/admin/users`, {
    headers: authHeaders(),
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
    clearSessionId();
    return { authRequired: true };
  }
  if (res.status === 403) {
    return { forbidden: true, message: data.message || "Admin access only." };
  }
  if (res.status === 503) {
    return { notConfigured: true, message: data.message };
  }
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

export async function fetchGallery(slug) {
  const res = await fetch(`${API_BASE}/api/gallery/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

export { API_BASE };
