import { useEffect } from "react";

export default function LogoutModal({ open, user, loading, onCancel, onConfirm }) {
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      onClick={() => !loading && onCancel()}
    >
      <div
        className="modal-content confirm-modal"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="small-text" style={{ marginBottom: 10 }}>
          CONFIRM SIGN OUT
        </p>
        <h2 id="logout-modal-title" className="confirm-title">
          Sign out of Pixora?
        </h2>
        <p className="sub-text confirm-text">
          You will need to sign in again with your Google account to view and
          download your cloud photos.
        </p>

        {user?.email && (
          <div className="confirm-user">
            {user.picture && (
              <img
                src={user.picture}
                alt={user.name || "User"}
                className="user-avatar"
                referrerPolicy="no-referrer"
              />
            )}
            <span>{user.email}</span>
          </div>
        )}

        <div className="confirm-actions">
          <button
            type="button"
            className="outline-btn"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="gold-btn"
            onClick={onConfirm}
            disabled={loading}
          >
            {loading ? "Signing out..." : "Sign Out"}
          </button>
        </div>
      </div>
    </div>
  );
}
