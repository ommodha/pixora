import express from "express";
import { getMicrosoftAuthUrl } from "../services/microsoft.js";

const router = express.Router();

router.get("/status", (req, res) => {
  res.json({ ok: true, service: "auth" });
});

router.get("/microsoft", (req, res) => {
  const url = getMicrosoftAuthUrl();
  if (!url) {
    return res.status(501).json({
      error: "Microsoft OAuth is not configured yet.",
    });
  }
  res.redirect(url);
});

export default router;
