import { useEffect, useState } from "react";
import FolderPicker from "../components/FolderPicker.jsx";
import PhotoGrid from "../components/PhotoGrid.jsx";
import PhotoModal from "../components/PhotoModal.jsx";
import { fetchFolders, fetchPhotos, getGoogleLoginUrl } from "../services/api.js";

export default function Dashboard() {
  const [photos, setPhotos] = useState([]);
  const [folders, setFolders] = useState([]);
  const [selectedFolder, setSelectedFolder] = useState("all");
  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const handleRetry = () => {
    setLoading(true);
    setError("");
    setAuthRequired(false);
    setReloadKey((k) => k + 1);
  };

  const handleFolderChange = (folderId) => {
    setSelectedFolder(folderId);
    setLoading(true);
    setError("");
  };

  useEffect(() => {
    let active = true;
    fetchFolders()
      .then((data) => {
        if (!active) return;
        if (Array.isArray(data)) {
          setFolders(data);
        }
      })
      .catch(() => {
        // Folder list is optional; photo error handling will report connectivity issues.
      });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  useEffect(() => {
    let active = true;
    fetchPhotos(selectedFolder)
      .then((data) => {
        if (!active) return;
        if (data?.authRequired) {
          setAuthRequired(true);
        } else if (Array.isArray(data)) {
          setPhotos(data);
        } else if (data?.error) {
          setError(data.message || data.error);
        }
      })
      .catch(() => {
        if (!active) return;
        setError(
          "Unable to connect to the server. Please make sure the backend is running and try again."
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [selectedFolder, reloadKey]);

  return (
    <div className="section-container">
      <div className="dashboard-toolbar">
        <div>
          <p className="small-text">DASHBOARD</p>
          <h2>
            My Photos{!authRequired && !loading && !error ? ` (${photos.length})` : ""}
          </h2>
        </div>
        {!authRequired && !error && (
          <FolderPicker
            folders={folders}
            selectedFolder={selectedFolder}
            onChange={handleFolderChange}
          />
        )}
      </div>

      {loading && <div className="status-banner">Loading your gallery...</div>}

      {!loading && authRequired && (
        <div className="card center-card">
          <p className="small-text" style={{ marginBottom: 10 }}>
            SIGN IN REQUIRED
          </p>
          <h2>Access Your Gallery</h2>
          <p className="sub-text">
            Connect your Google account to securely view, organize, and download
            your cloud photos.
          </p>
          <a href={getGoogleLoginUrl()} className="gold-btn">
            Continue with Google
          </a>
        </div>
      )}

      {!loading && !authRequired && error && (
        <div className="card center-card">
          <p className="small-text" style={{ marginBottom: 10 }}>
            CONNECTION ISSUE
          </p>
          <h2>Something Went Wrong</h2>
          <p className="sub-text">{error}</p>
          <button type="button" className="gold-btn" onClick={handleRetry}>
            Try Again
          </button>
        </div>
      )}

      {!loading && !authRequired && !error && (
        <PhotoGrid photos={photos} onSelect={setSelectedPhoto} />
      )}

      <PhotoModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />
    </div>
  );
}
