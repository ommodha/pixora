export default function Navbar({ currentPath, onNavigate, user, onLogout }) {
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
        {user?.isAdmin && (
          <button
            className={`nav-link ${currentPath === "/admin" ? "active" : ""}`}
            onClick={() => onNavigate("/admin")}
          >
            Admin
          </button>
        )}

        {user ? (
          <div className="user-chip">
            {user.picture && (
              <img
                src={user.picture}
                alt={user.name || "User"}
                className="user-avatar"
                referrerPolicy="no-referrer"
              />
            )}
            <span className="user-name">{user.given_name || user.name || user.email}</span>
            <button className="login-btn" onClick={onLogout}>
              Logout
            </button>
          </div>
        ) : (
          <button className="login-btn" onClick={() => onNavigate("/login")}>
            Login
          </button>
        )}
      </div>
    </nav>
  );
}
