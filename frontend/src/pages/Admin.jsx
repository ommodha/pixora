import { useEffect, useState } from "react";
import { fetchAdminUsers, getGoogleLoginUrl } from "../services/api.js";

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Admin() {
  const [state, setState] = useState({
    loading: true,
    authRequired: false,
    forbidden: false,
    notConfigured: false,
    message: "",
    error: "",
    users: [],
    totalUsers: 0,
    totalLogins: 0,
  });

  useEffect(() => {
    let active = true;
    fetchAdminUsers()
      .then((data) => {
        if (!active) return;
        if (data?.authRequired) {
          setState((s) => ({ ...s, loading: false, authRequired: true }));
        } else if (data?.forbidden) {
          setState((s) => ({
            ...s,
            loading: false,
            forbidden: true,
            message: data.message,
          }));
        } else if (data?.notConfigured) {
          setState((s) => ({
            ...s,
            loading: false,
            notConfigured: true,
            message: data.message,
          }));
        } else {
          setState((s) => ({
            ...s,
            loading: false,
            users: data.users || [],
            totalUsers: data.totalUsers || 0,
            totalLogins: data.totalLogins || 0,
          }));
        }
      })
      .catch(() => {
        if (!active) return;
        setState((s) => ({
          ...s,
          loading: false,
          error: "Unable to load user analytics. Please try again.",
        }));
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="section-container">
      <div className="dashboard-toolbar">
        <div>
          <p className="small-text">ADMIN ANALYTICS</p>
          <h2>Signed-In Users</h2>
        </div>
      </div>

      {state.loading && (
        <div className="status-banner">Loading user data...</div>
      )}

      {!state.loading && state.authRequired && (
        <div className="card center-card">
          <p className="small-text" style={{ marginBottom: 10 }}>
            SIGN IN REQUIRED
          </p>
          <h2>Admin Access</h2>
          <p className="sub-text">
            Sign in with your administrator Google account to view live user
            activity.
          </p>
          <a href={getGoogleLoginUrl()} className="gold-btn">
            Continue with Google
          </a>
        </div>
      )}

      {!state.loading && state.forbidden && (
        <div className="card center-card">
          <p className="small-text" style={{ marginBottom: 10 }}>
            ACCESS DENIED
          </p>
          <h2>Admin Only</h2>
          <p className="sub-text">{state.message}</p>
        </div>
      )}

      {!state.loading && state.notConfigured && (
        <div className="card center-card">
          <p className="small-text" style={{ marginBottom: 10 }}>
            SETUP REQUIRED
          </p>
          <h2>Connect Supabase</h2>
          <p className="sub-text">
            {state.message ||
              "Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to server/.env and run supabase-schema.sql in Supabase."}
          </p>
        </div>
      )}

      {!state.loading && state.error && (
        <div className="card center-card">
          <p className="small-text" style={{ marginBottom: 10 }}>
            CONNECTION ISSUE
          </p>
          <h2>Unable to Load Data</h2>
          <p className="sub-text">{state.error}</p>
        </div>
      )}

      {!state.loading &&
        !state.authRequired &&
        !state.forbidden &&
        !state.notConfigured &&
        !state.error && (
          <>
            <div className="admin-stats">
              <div className="card stat-card">
                <p className="small-text">TOTAL USERS</p>
                <p className="stat-value">{state.totalUsers}</p>
              </div>
              <div className="card stat-card">
                <p className="small-text">TOTAL LOGINS</p>
                <p className="stat-value">{state.totalLogins}</p>
              </div>
            </div>

            <div className="card table-card">
              {state.users.length === 0 ? (
                <p className="sub-text" style={{ marginBottom: 0, textAlign: "center" }}>
                  No users recorded yet.
                </p>
              ) : (
                <div className="table-scroll">
                  <table className="admin-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Email</th>
                        <th>Logins</th>
                        <th>Last Sign In</th>
                      </tr>
                    </thead>
                    <tbody>
                      {state.users.map((u) => (
                        <tr key={u.id || u.email}>
                          <td>
                            <div className="table-user">
                              {u.picture && (
                                <img
                                  src={u.picture}
                                  alt={u.name || "User"}
                                  className="user-avatar"
                                  referrerPolicy="no-referrer"
                                />
                              )}
                              <span>{u.name || "—"}</span>
                            </div>
                          </td>
                          <td>{u.email}</td>
                          <td>{u.login_count}</td>
                          <td>{formatDate(u.last_login)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
    </div>
  );
}
