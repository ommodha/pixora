require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { google } = require("googleapis");

const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";
const PORT = process.env.PORT || 5000;

const app = express();
app.use(cors({ origin: FRONTEND_URL, credentials: true }));
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ status: "ok", service: "Pixora API" });
});

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

let savedTokens = null;
let savedUser = null;

app.get("/auth/google", (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    prompt: "consent",
    scope: ["openid", "email", "profile", "https://www.googleapis.com/auth/drive.readonly"],
  });
  res.redirect(url);
});

app.get("/auth/google/callback", async (req, res) => {
  try {
    const { tokens } = await oauth2Client.getToken(req.query.code);
    savedTokens = tokens;
    oauth2Client.setCredentials(tokens);
    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const me = await oauth2.userinfo.get();
    savedUser = me.data;
    res.redirect(`${FRONTEND_URL}/?login=success`);
  } catch (err) {
    console.log(err);
    res.status(500).send("Authentication failed. Please try signing in again.");
  }
});

app.get("/api/me", (req, res) => {
  res.json(savedUser);
});

app.get("/api/photos", async (req, res) => {
  if (!savedTokens) {
    return res.status(401).json({
      error: "AUTH_REQUIRED",
      message: "Please sign in to access your photos.",
    });
  }
  oauth2Client.setCredentials(savedTokens);
  const drive = google.drive({ version: "v3", auth: oauth2Client });
  const result = await drive.files.list({
    q: "mimeType contains 'image/' and trashed = false",
    fields: "files(id,name,thumbnailLink,webViewLink)",
    pageSize: 50,
  });
  res.json(result.data.files);
});

app.get("/api/photos/:id/download", async (req, res) => {
  if (!savedTokens) {
    return res.status(401).json({
      error: "AUTH_REQUIRED",
      message: "Please sign in to download photos.",
    });
  }
  try {
    oauth2Client.setCredentials(savedTokens);
    const drive = google.drive({ version: "v3", auth: oauth2Client });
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
    res.status(500).json({ error: "Unable to download this photo. Please try again." });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});