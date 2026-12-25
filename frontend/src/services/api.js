const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function getGoogleLoginUrl() {
  return `${API_BASE}/auth/google`;
}

export async function fetchPhotos() {
  const res = await fetch(`${API_BASE}/api/photos`);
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

export async function fetchGallery(slug) {
  const res = await fetch(`${API_BASE}/api/gallery/${encodeURIComponent(slug)}`);
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return res.json();
}

export { API_BASE };
