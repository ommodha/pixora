import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import authRoutes from "./routes/auth.js";
import galleryRoutes from "./routes/gallery.js";
import photosRoutes from "./routes/photos.js";
import usersRoutes from "./routes/users.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, "../.env") });

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Pixora backend chalu che" });
});

app.use("/auth", authRoutes);
app.use("/api/users", usersRoutes);
app.use("/api/gallery", galleryRoutes);
app.use("/api/photos", photosRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server chalu: http://localhost:${PORT}`);
});
