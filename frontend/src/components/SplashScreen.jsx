import { useEffect, useState } from "react";

export default function SplashScreen() {
  const [phase, setPhase] = useState("show"); // "show" | "hide" | "done"

  useEffect(() => {
    const fadeTimer = setTimeout(() => setPhase("hide"), 1300);
    const doneTimer = setTimeout(() => setPhase("done"), 1800);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(doneTimer);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      className={`splash-screen ${phase === "hide" ? "splash-hide" : ""}`}
      aria-hidden="true"
    >
      <div className="splash-content">
        <div className="splash-logo-wrap">
          <div className="splash-ring" />
          <img src="/logo.png" alt="" className="splash-logo" />
        </div>
        <h1 className="splash-title">PIXORA</h1>
        <p className="splash-tagline">YOUR PHOTOS, YOUR GALLERY</p>
        <div className="splash-bar">
          <div className="splash-bar-fill" />
        </div>
      </div>
    </div>
  );
}
