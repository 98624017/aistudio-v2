import express, { type Express } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler } from "./middleware/error-handler";
import { rateLimiter } from "./middleware/rate-limiter";
import { authRouter } from "./routes/auth";
import { creditsRouter } from "./routes/credits";
import { tasksRouter } from "./routes/tasks";
import { toolsRouter } from "./routes/tools";
import { announcementsRouter } from "./routes/announcements";
import { shareRouter } from "./routes/share";
import { statsRouter } from "./routes/stats";
import { aitoolsRouter } from "./routes/aitools";

export const app: Express = express();

// Security headers
app.use(helmet());

// CORS — restrict to known frontend origins; in production set ALLOWED_ORIGINS env var
const allowedOrigins =
  process.env.NODE_ENV === "production"
    ? (process.env.ALLOWED_ORIGINS ?? "").split(",").filter(Boolean)
    : ["http://localhost:5173", "http://localhost:3000"];

app.use(
  cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false,
    credentials: true,
  }),
);

// Request logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("combined"));
}

// Body parsing — limit to 1mb for JSON; images are base64 in settings so cap generously but not at 50mb
app.use(express.json({ limit: "5mb" }));

// Rate limiting
app.use(rateLimiter);

// Health check
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

// Routes
app.use("/api/auth", authRouter);
app.use("/api/credits", creditsRouter);
app.use("/api/aitools/tasks", tasksRouter);
app.use("/api/tools", toolsRouter);
app.use("/api/announcements", announcementsRouter);
app.use("/api/share", shareRouter);
app.use("/api/stats", statsRouter);
app.use("/api/aitools", aitoolsRouter);

// 404 handler
app.use("/api", (_req, res) => {
  res.status(404).json({ success: false, error: "Not found" });
});

// Global error handler
app.use(errorHandler);
