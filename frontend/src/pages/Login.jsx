import { getGoogleLoginUrl } from "../services/api.js";

export default function Login() {
  return (
    <div className="section-container">
      <div className="card center-card">
        <p className="small-text" style={{ marginBottom: 10 }}>
          PIXORA ACCOUNT
        </p>
        <h2>Connect Your Cloud</h2>
        <p className="sub-text">
          Sign in with your Google account to securely access and share your
          cloud photo gallery.
        </p>
        <a href={getGoogleLoginUrl()} className="gold-btn">
          Continue with Google
        </a>
      </div>
    </div>
  );
}
