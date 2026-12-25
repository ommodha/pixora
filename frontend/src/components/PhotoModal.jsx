import DownloadButton from "./DownloadButton.jsx";

export default function PhotoModal({ photo, onClose }) {
  if (!photo) return null;

  const src = photo.thumbnailLink || photo.url;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <img
          src={src}
          alt={photo.name || "Pixora photo"}
          referrerPolicy="no-referrer"
        />
        <div className="modal-footer">
          <span className="gallery-card-name">{photo.name}</span>
          <div className="modal-actions">
            <DownloadButton photo={photo} />
            {photo.webViewLink && (
              <a
                href={photo.webViewLink}
                target="_blank"
                rel="noreferrer"
                className="outline-btn"
              >
                Drive
              </a>
            )}
            <button className="outline-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
