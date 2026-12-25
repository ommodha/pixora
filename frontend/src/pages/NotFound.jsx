export default function NotFound({ onNavigate }) {
  return (
    <div className="section-container">
      <div className="card center-card">
        <p className="small-text" style={{ marginBottom: 10 }}>
          ERROR 404
        </p>
        <h2>Page Not Found</h2>
        <p className="sub-text">The page you are looking for does not exist.</p>
        <button className="gold-btn" onClick={() => onNavigate("/")}>
          Back to Home
        </button>
      </div>
    </div>
  );
}
