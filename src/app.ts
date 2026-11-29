import "dotenv/config";
import express, { Express, NextFunction, Request, Response } from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { connectDB } from "./config/db";
import { authRoutes } from "./routes/auth-routes";
import { homeRoutes } from "./routes/homes-routes";
import { reservationRoutes } from "./routes/reservation-routes";
import { userRoutes } from "./routes/user-routes";
import { uploadRoutes } from "./routes/image-route";
import chatRouter from "./routes/chat-router";
import notificationRoutes from "./routes/notification-routes";
import specs from "./utils/swagger";

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000", // for local development
  "https://airbnb-clone-frontend-self.vercel.app", // for Vercel production
  // Extra comma-separated origins, e.g. preview deployments
  ...(process.env.CORS_ORIGINS?.split(",").map((o) => o.trim()).filter(Boolean) ?? []),
];

export const app: Express = express();

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(specs));

app.use(express.json());

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin like mobile apps or curl requests
      if (!origin) return callback(null, true);
      if (allowedOrigins.indexOf(origin) === -1) {
        const msg =
          "The CORS policy for this site does not allow access from the specified origin.";
        return callback(new Error(msg), false);
      }
      return callback(null, true);
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true, // Include credentials if needed (cookies, etc.)
  })
);

// Simple health check (no database needed)
app.get("/api/health", (_req, res) => {
  res.status(200).json({ status: "ok" });
});

// Make sure the database is connected before handling API requests
app.use("/api", async (_req: Request, res: Response, next: NextFunction) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("MongoDB connection error:", err instanceof Error ? err.message : String(err));
    res.status(503).json({ error: "Database unavailable" });
  }
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/homes", homeRoutes);
app.use("/api/reservation", reservationRoutes);
app.use("/api/user", userRoutes);
app.use("/api/images", uploadRoutes);
app.use("/api/chat", chatRouter);
app.use("/api/notification", notificationRoutes);

// Catch-all error handler so a failing request returns 500 instead of crashing
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error(`Unhandled error on ${req.method} ${req.originalUrl}:`, err);
  if (res.headersSent) return next(err);
  res.status(500).json({ error: "Internal server error" });
});

export default app;
