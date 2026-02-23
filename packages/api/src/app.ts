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

// CORS
app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
    credentials: true,
  }),
);

// Request logging
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}

// Body parsing
app.use(express.json({ limit: "50mb" }));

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
