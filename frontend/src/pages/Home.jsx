import { useState } from "react";
import Hero from "../components/Hero.jsx";
import PhotoGrid from "../components/PhotoGrid.jsx";
import PhotoModal from "../components/PhotoModal.jsx";

const SAMPLE_PHOTOS = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `sample-${n}`,
  name: `Sample Photo ${n}`,
  url: `https://picsum.photos/600/400?random=${n}`,
}));

export default function Home({ loginSuccess, onNavigate }) {
  const [selectedPhoto, setSelectedPhoto] = useState(null);

  return (
    <>
      {loginSuccess && (
        <div className="section-container" style={{ paddingBottom: 0 }}>
          <div className="status-banner">
            Signed in successfully!{" "}
            <button
              className="outline-btn"
              style={{ marginLeft: 12, padding: "6px 14px" }}
              onClick={() => onNavigate("/dashboard")}
            >
              Open Dashboard
            </button>
          </div>
        </div>
      )}

      <Hero onStart={() => onNavigate("/login")} />
      <PhotoGrid photos={SAMPLE_PHOTOS} onSelect={setSelectedPhoto} />
      <PhotoModal
        photo={selectedPhoto}
        onClose={() => setSelectedPhoto(null)}
      />
    </>
  );
}
