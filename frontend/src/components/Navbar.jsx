export default function Navbar({ currentPath, onNavigate }) {
  return (
    <nav className="navbar">
      <div className="brand" onClick={() => onNavigate("/")}>
        <img src="/logo.png" alt="Pixora logo" className="brand-logo" />
        <h1 className="logo">PIXORA</h1>
      </div>

      <div className="nav-actions">
        <button
          className={`nav-link ${currentPath === "/" ? "active" : ""}`}
          onClick={() => onNavigate("/")}
        >
          Home
        </button>
        <button
          className={`nav-link ${currentPath === "/dashboard" ? "active" : ""}`}
          onClick={() => onNavigate("/dashboard")}
        >
          Dashboard
        </button>
        <button
          className={`nav-link ${currentPath.startsWith("/gallery") ? "active" : ""}`}
          onClick={() => onNavigate("/gallery/demo")}
        >
          Gallery
        </button>
        <button className="login-btn" onClick={() => onNavigate("/login")}>
          Login
        </button>
      </div>
    </nav>
  );
}
