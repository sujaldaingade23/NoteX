import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { connectdb } from "./config/db.js";
import ratelimiter from "./middleware/ratelimiter.js";
import authRoutes from "./routes/authRoutes.js";
import route from "./routes/notesroutes.js";
import aiRoutes from "./routes/aiRoutes.js";

const app = express();
const PORT = process.env.PORT || 5001;
const __dirname = path.resolve();

app.use(express.json());
app.use(ratelimiter);

if (process.env.NODE_ENV !== "production") {
  app.use(
    cors({
      origin: ["http://localhost:5173", "http://127.0.0.1:5173"],
    })
  );
}

app.use("/api/auth", authRoutes);
app.use("/api/notes", route);
app.use("/api/ai", aiRoutes);

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/notedm/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/notedm/dist/index.html"));
  });
}

connectdb().then(() => {
  app.listen(PORT, () => {
    console.log(`server stated ${PORT}`);
  });
});