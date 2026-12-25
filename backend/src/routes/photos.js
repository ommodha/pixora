import express from "express";
import { listOneDrivePhotos } from "../services/onedrive.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const photos = await listOneDrivePhotos(req.accessToken);
    res.json(photos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
