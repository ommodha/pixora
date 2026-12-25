import express from "express";

const router = express.Router();

router.get("/", (req, res) => {
  res.json({ galleries: [] });
});

router.get("/:slug", (req, res) => {
  res.json({ slug: req.params.slug, photos: [] });
});

export default router;
