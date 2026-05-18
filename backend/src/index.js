import "dotenv/config";
import express from "express";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import uploadRouter from "./routes/upload.js";
import qaRouter from "./routes/qa.js";
import { errorHandler } from "./middleware/errorHandler.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 5000;

// Only need CORS in local dev (production: same origin)
if (process.env.NODE_ENV !== "production") {
  app.use(cors({ origin: "http://localhost:3000" }));
}

app.use(express.json());

app.get("/health", (req, res) => res.json({ status: "ok" }));
app.use("/api/upload", uploadRouter);
app.use("/api/ask", qaRouter);

// Serve React build
const publicDir = path.join(__dirname, "../public");
app.use(express.static(publicDir));
app.get("*", (_req, res) => res.sendFile(path.join(publicDir, "index.html")));

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  console.log(`AI Service: ${process.env.AI_SERVICE_URL}`);
});
