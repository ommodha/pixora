import { useEffect, useState } from "react";
import LogoutModal from "./components/LogoutModal.jsx";
import Navbar from "./components/Navbar.jsx";
import SplashScreen from "./components/SplashScreen.jsx";
import Admin from "./pages/Admin.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import NotFound from "./pages/NotFound.jsx";
import PrivacyPolicy from "./pages/PrivacyPolicy.jsx";
import PublicGallery from "./pages/PublicGallery.jsx";
import TermsOfService from "./pages/TermsOfService.jsx";
import { captureSessionFromHash, fetchMe, logout } from "./services/api.js";

// Capture OAuth session token immediately from URL hash before initial render
captureSessionFromHash();

const CURRENT_YEAR = new Date().getFullYear();

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [user, setUser] = useState(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const loginSuccess =
    new URLSearchParams(window.location.search).get("login") === "success";

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    let active = true;
    fetchMe()
      .then((data) => {
        if (active) setUser(data || null);
      })
      .catch(() => {
        // Ignore if backend is temporarily unreachable
      });
    return () => {
      active = false;
    };
  }, [path]);

  const navigate = (nextPath) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, "", nextPath);
    }
    setPath(nextPath);
    window.scrollTo(0, 0);
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    await logout().catch(() => {});
    setUser(null);
    setLoggingOut(false);
    setShowLogoutModal(false);
    window.history.pushState({}, "", "/");
    setPath("/");
  };

  let content;
  if (path === "/") {
    content = <Home loginSuccess={loginSuccess} onNavigate={navigate} />;
  } else if (path === "/login") {
    content = <Login />;
  } else if (path === "/dashboard") {
    content = <Dashboard />;
  } else if (path === "/admin") {
    content = <Admin />;
  } else if (path === "/privacy") {
    content = <PrivacyPolicy />;
  } else if (path === "/terms") {
    content = <TermsOfService />;
  } else if (path.startsWith("/gallery/")) {
    const slug = path.replace("/gallery/", "") || "demo";
    content = <PublicGallery slug={slug} />;
  } else {
    content = <NotFound onNavigate={navigate} />;
  }

  return (
    <div className="page">
      <SplashScreen />
      <Navbar
        currentPath={path}
        onNavigate={navigate}
        user={user}
        onLogout={handleLogoutClick}
      />
      <main className="page-main">{content}</main>
      <footer className="footer">
        <p>© {CURRENT_YEAR} Pixora</p>
        <div className="footer-links">
          <button
            type="button"
            className="footer-link"
            onClick={() => navigate("/privacy")}
          >
            Privacy Policy
          </button>
          <button
            type="button"
            className="footer-link"
            onClick={() => navigate("/terms")}
          >
            Terms of Service
          </button>
        </div>
      </footer>
      <LogoutModal
        open={showLogoutModal}
        user={user}
        loading={loggingOut}
        onCancel={() => setShowLogoutModal(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}

export default App;
