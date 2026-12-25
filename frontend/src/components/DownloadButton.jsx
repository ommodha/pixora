import { useState } from "react";
import { getPhotoDownloadUrl } from "../services/api.js";

function isDrivePhoto(photo) {
  if (!photo?.id) return false;
  return !String(photo.id).startsWith("sample-") && !String(photo.id).startsWith("gallery-");
}

export default function DownloadButton({ photo, compact = false }) {
  const [downloading, setDownloading] = useState(false);

  if (!photo) return null;

  const fileName = (photo.name || "pixora-photo").replace(/\s+/g, "-");
  const isDrive = isDrivePhoto(photo);
  const fallbackHref = photo.webViewLink || photo.url || photo.thumbnailLink;

  const handleDownload = async (e) => {
    e.stopPropagation();

    if (isDrive) {
      const link = document.createElement("a");
      link.href = getPhotoDownloadUrl(photo.id);
      link.download = photo.name || "pixora-photo.jpg";
      document.body.appendChild(link);
      link.click();
      link.remove();
      return;
    }

    if (!fallbackHref) return;
    setDownloading(true);
    try {
      const res = await fetch(fallbackHref);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName.endsWith(".jpg") ? fileName : `${fileName}.jpg`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(() => URL.revokeObjectURL(blobUrl), 1000);
    } catch {
      window.open(fallbackHref, "_blank", "noreferrer");
    } finally {
      setDownloading(false);
    }
  };

  return (
    <button
      type="button"
      className="outline-btn"
      onClick={handleDownload}
      disabled={downloading}
      style={
        compact
          ? { padding: "6px 12px", fontSize: "12px", whiteSpace: "nowrap" }
          : undefined
      }
    >
      {downloading ? "Saving..." : compact ? "Download" : "Download Pic"}
    </button>
  );
}
