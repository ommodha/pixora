import express from "express";
import { checkLogin } from "../middleware/checkLogin.js";

const router = express.Router();

router.get("/me", checkLogin, (req, res) => {
  res.json({ user: req.user || null });
});

export default router;
