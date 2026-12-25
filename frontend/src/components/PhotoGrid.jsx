import DownloadButton from "./DownloadButton.jsx";

export default function PhotoGrid({ photos, onSelect }) {
  if (!photos || photos.length === 0) {
    return (
      <div className="section-container">
        <div className="card center-card">
          <p className="sub-text" style={{ marginBottom: 0 }}>
            No photos found in your gallery yet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="gallery">
      {photos.map((photo) => {
        const src = photo.thumbnailLink || photo.url;
        return (
          <div
            key={photo.id}
            className="gallery-card"
            onClick={() => onSelect && onSelect(photo)}
          >
            <img
              src={src}
              alt={photo.name || "Pixora photo"}
              referrerPolicy="no-referrer"
              loading="lazy"
            />
            <div className="gallery-card-meta">
              <span className="gallery-card-name">
                {photo.name || "Untitled photo"}
              </span>
              <DownloadButton photo={photo} compact />
            </div>
          </div>
        );
      })}
    </div>
  );
}
