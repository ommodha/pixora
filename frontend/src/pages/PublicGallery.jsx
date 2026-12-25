import { useState } from "react";
import PhotoGrid from "../components/PhotoGrid.jsx";
import PhotoModal from "../components/PhotoModal.jsx";

const DEMO_PHOTOS = [10, 11, 12, 13, 14, 15].map((n) => ({
  id: `gallery-${n}`,
  name: `Gallery Photo ${n}`,
  url: `https://picsum.photos/600/400?random=${n}`,
}));

export default function PublicGallery({ slug = "demo" }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  return (
    <div className="section-container">
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <p className="small-text">PUBLIC GALLERY</p>
        <h2 style={{ fontSize: 38, marginTop: 8 }}>{slug}</h2>
      </div>
      <PhotoGrid photos={DEMO_PHOTOS} onSelect={setSelectedPhoto} />
      <PhotoModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />
    </div>
  );
}
