import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import careerRouter from "./routes/career.js";
import skillRouter from "./routes/skill.js";
import resumeRouter from "./routes/resume.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

// --- Session Middleware ---
// Every API request must carry a User-Id header representing the physical device/browser.
app.use("/api", (req, res, next) => {
  // Gracefully accept X-Session-Id for backwards compatibility during pivot, but expecting X-User-Id
  const userId = req.headers["x-user-id"] || req.headers["x-session-id"];
  if (!userId || typeof userId !== "string" || userId.trim() === "") {
    res.status(400).json({ error: "Missing X-User-Id header" });
    return;
  }
  res.locals.userId = userId.trim();
  next();
});

app.use("/api", careerRouter);
app.use("/api", skillRouter);
app.use("/api", resumeRouter);

// Serve built frontend
app.use(express.static(path.join(__dirname, "../../client/dist")));

// SPA fallback
app.get("/{*splat}", (req, res) => {
  if (req.path.startsWith("/api")) return res.status(404).json({ error: "Not found" });
  res.sendFile(path.join(__dirname, "../../client/dist/index.html"));
});

app.listen(PORT, () => {
  console.log(`Career Services server running on http://localhost:${PORT}`);
});

export default app;
