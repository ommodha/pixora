import { useEffect, useState } from "react";
import Navbar from "./components/Navbar.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import NotFound from "./pages/NotFound.jsx";
import PublicGallery from "./pages/PublicGallery.jsx";

function App() {
  const [path, setPath] = useState(window.location.pathname);
  const loginSuccess =
    new URLSearchParams(window.location.search).get("login") === "success";

  useEffect(() => {
    const handlePopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = (nextPath) => {
    if (nextPath !== window.location.pathname) {
      window.history.pushState({}, "", nextPath);
    }
    setPath(nextPath);
  };

  let content;
  if (path === "/") {
    content = <Home loginSuccess={loginSuccess} onNavigate={navigate} />;
  } else if (path === "/login") {
    content = <Login />;
  } else if (path === "/dashboard") {
    content = <Dashboard />;
  } else if (path.startsWith("/gallery/")) {
    const slug = path.replace("/gallery/", "") || "demo";
    content = <PublicGallery slug={slug} />;
  } else {
    content = <NotFound onNavigate={navigate} />;
  }

  return (
    <div className="page">
      <Navbar currentPath={path} onNavigate={navigate} />
      {content}
    </div>
  );
}

export default App;
