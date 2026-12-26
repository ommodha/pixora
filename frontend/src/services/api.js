const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getGoogleLoginUrl() {
  return `${API_BASE}/auth/google`;
}

export async function fetchMe() {
  const res = await fetch(`${API_BASE}/api/me`);
  if (!res.ok) return null;
  return res.json();
}

export async function logout() {
  const res = await fetch(`${API_BASE}/auth/logout`, { method: "POST" });
  return res.ok;
}

export async function fetchFolders() {
  const res = await fetch(`${API_BASE}/api/folders`);
  if (res.status === 401) {
    return { authRequired: true };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

export async function fetchPhotos(folderId = "all") {
  const query =
    folderId && folderId !== "all"
      ? `?folderId=${encodeURIComponent(folderId)}`
      : "";
  const res = await fetch(`${API_BASE}/api/photos${query}`);
  if (res.status === 401) {
    return { authRequired: true };
  }
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  const data = await res.json();
  if (data?.error === "AUTH_REQUIRED" || data?.error === "Pehla login karo") {
    return { authRequired: true };
  }
  return data;
}

export function getPhotoDownloadUrl(photoId) {
  return `${API_BASE}/api/photos/${encodeURIComponent(photoId)}/download`;
}

export async function fetchAdminUsers() {
  const res = await fetch(`${API_BASE}/api/admin/users`);
  const data = await res.json().catch(() => ({}));
  if (res.status === 401) {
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
