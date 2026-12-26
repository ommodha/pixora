require("dotenv").config();
const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const { google } = require("googleapis");
const { createClient } = require("@supabase/supabase-js");

const FRONTEND_URL = (process.env.FRONTEND_URL || "http://localhost:5173").replace(/\/$/, "");
const PORT = process.env.PORT || 5000;
const ADMIN_EMAIL = (process.env.ADMIN_EMAIL || "").toLowerCase();
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const supabase =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const app = express();
app.use(
  cors({
    origin: [FRONTEND_URL, "http://localhost:5173"],
    credentials: true,
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
app.use(express.json());

// Per-user session store (isolated by cryptographically random session ID)
const sessions = new Map();

function createOAuthClient() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    process.env.GOOGLE_REDIRECT_URI
  );
}

function getSessionFromRequest(req) {
  const authHeader = req.headers.authorization || "";
  if (!authHeader.startsWith("Bearer ")) return null;
  const sessionId = authHeader.slice(7).trim();
  if (!sessionId) return null;

  const session = sessions.get(sessionId);
  if (!session) return null;
  if (Date.now() - session.createdAt > SESSION_TTL_MS) {
    sessions.delete(sessionId);
    return null;
  }
  return { sessionId, ...session };
}

function getDriveClient(tokens) {
  const client = createOAuthClient();
  client.setCredentials(tokens);
  return google.drive({ version: "v3", auth: client });
}

// Periodically clear expired sessions
setInterval(() => {
  const now = Date.now();
  for (const [id, session] of sessions.entries()) {
    if (now - session.createdAt > SESSION_TTL_MS) {
      sessions.delete(id);
    }
  }
}, 60 * 60 * 1000).unref();

async function recordUserLogin(profile) {
  if (!supabase || !profile?.email) return;
  try {
    const { data: existing, error: fetchErr } = await supabase
      .from("users")
      .select("id, login_count")
      .eq("email", profile.email)
      .maybeSingle();
    if (fetchErr) {
      console.log("Supabase read error:", fetchErr.message);
      return;
    }

    const now = new Date().toISOString();
    if (existing) {
      const { error } = await supabase
        .from("users")
        .update({
          google_id: profile.id || null,
          name: profile.name || null,
          picture: profile.picture || null,
          login_count: (existing.login_count || 0) + 1,
          last_login: now,
        })
        .eq("id", existing.id);
      if (error) console.log("Supabase update error:", error.message);
    } else {
      const { error } = await supabase.from("users").insert({
        google_id: profile.id || null,
        email: profile.email,
        name: profile.name || null,
        picture: profile.picture || null,
        login_count: 1,
        first_login: now,
        last_login: now,
      });
      if (error) console.log("Supabase insert error:", error.message);
    }
  } catch (err) {
    console.log("Supabase tracking error:", err.message);
  }
}

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "Pixora API" });
});

app.get("/auth/google", (req, res) => {
  const oauth2Client = createOAuthClient();
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: [
      "openid",
      "email",
      "profile",
      "https://www.googleapis.com/auth/drive.readonly",
    ],
  });
  res.redirect(url);
});

app.get("/auth/google/callback", async (req, res) => {
  try {
    if (!req.query.code) {
      return res.redirect(`${FRONTEND_URL}/login?error=missing_code`);
    }
    const oauth2Client = createOAuthClient();
    const { tokens } = await oauth2Client.getToken(req.query.code);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const me = await oauth2.userinfo.get();
    const user = me.data;

    const sessionId = crypto.randomBytes(32).toString("hex");
    sessions.set(sessionId, {
      tokens,
      user,
      createdAt: Date.now(),
    });

    await recordUserLogin(user);

    // Pass session ID in URL hash fragment so it is never sent to server logs or Referer headers
    res.redirect(`${FRONTEND_URL}/?login=success#session=${sessionId}`);
  } catch (err) {
    console.log(err);
    res.status(500).send("Authentication failed. Please try signing in again.");
  }
});

app.get("/api/me", (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) return res.json(null);
  res.json({
    ...session.user,
    isAdmin:
      Boolean(ADMIN_EMAIL) &&
      (session.user.email || "").toLowerCase() === ADMIN_EMAIL,
  });
});

app.post("/auth/logout", (req, res) => {
  const session = getSessionFromRequest(req);
  if (session) {
    sessions.delete(session.sessionId);
  }
  res.json({ ok: true });
});

app.get("/api/admin/users", async (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({
      error: "AUTH_REQUIRED",
      message: "Please sign in as an administrator.",
    });
  }
  if (
    !ADMIN_EMAIL ||
    (session.user.email || "").toLowerCase() !== ADMIN_EMAIL
  ) {
    return res.status(403).json({
      error: "FORBIDDEN",
      message: "You do not have permission to view user analytics.",
    });
  }
  if (!supabase) {
    return res.status(503).json({
      error: "SUPABASE_NOT_CONFIGURED",
      message:
        "Add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to server/.env and run supabase-schema.sql in Supabase SQL Editor.",
    });
  }
  try {
    const { data, error } = await supabase
      .from("users")
      .select("id, email, name, picture, login_count, first_login, last_login")
      .order("last_login", { ascending: false });
    if (error) {
      return res.status(500).json({ error: error.message });
    }
    const users = data || [];
    const totalLogins = users.reduce(
      (sum, u) => sum + (u.login_count || 0),
      0
    );
    res.json({
      users,
      totalUsers: users.length,
      totalLogins,
    });
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Unable to load users from Supabase." });
  }
});

app.get("/api/folders", async (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({
      error: "AUTH_REQUIRED",
      message: "Please sign in to access your folders.",
    });
  }
  try {
    const drive = getDriveClient(session.tokens);
    const result = await drive.files.list({
      q: "mimeType = 'application/vnd.google-apps.folder' and trashed = false",
      fields: "files(id,name)",
      orderBy: "name",
      pageSize: 100,
    });
    res.json(result.data.files || []);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Unable to load folders." });
  }
});

app.get("/api/photos", async (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({
      error: "AUTH_REQUIRED",
      message: "Please sign in to access your photos.",
    });
  }
  try {
    const folderId = req.query.folderId;
    let query = "mimeType contains 'image/' and trashed = false";
    if (folderId && folderId !== "all") {
      if (!/^[a-zA-Z0-9_-]+$/.test(folderId)) {
        return res.status(400).json({ error: "Invalid folder ID." });
      }
      query = `'${folderId}' in parents and mimeType contains 'image/' and trashed = false`;
    }
    const drive = getDriveClient(session.tokens);
    const result = await drive.files.list({
      q: query,
      fields: "files(id,name,thumbnailLink,webViewLink)",
      pageSize: 50,
    });
    res.json(result.data.files || []);
  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Unable to load photos." });
  }
});

app.get("/api/photos/:id/download", async (req, res) => {
  const session = getSessionFromRequest(req);
  if (!session) {
    return res.status(401).json({
      error: "AUTH_REQUIRED",
      message: "Please sign in to download photos.",
    });
  }
  try {
    const drive = getDriveClient(session.tokens);
    const meta = await drive.files.get({
      fileId: req.params.id,
      fields: "name,mimeType",
    });
    const fileRes = await drive.files.get(
      { fileId: req.params.id, alt: "media" },
      { responseType: "stream" }
    );
    const safeName = (meta.data.name || "pixora-photo.jpg").replace(
      /["\r\n\\/:*?<>|]/g,
      "_"
    );
    res.setHeader(
      "Content-Type",
      meta.data.mimeType || "application/octet-stream"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
    fileRes.data.pipe(res);
  } catch (err) {
    console.log(err);
    res.status(500).json({
      error: "Unable to download this photo. Please try again.",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
