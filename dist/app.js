"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.app = void 0;
require("dotenv/config");
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const db_1 = require("./config/db");
const auth_routes_1 = require("./routes/auth-routes");
const homes_routes_1 = require("./routes/homes-routes");
const reservation_routes_1 = require("./routes/reservation-routes");
const user_routes_1 = require("./routes/user-routes");
const image_route_1 = require("./routes/image-route");
const chat_router_1 = __importDefault(require("./routes/chat-router"));
const notification_routes_1 = __importDefault(require("./routes/notification-routes"));
const swagger_1 = __importDefault(require("./utils/swagger"));
const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:3000", // for local development
    "https://airbnb-clone-frontend-self.vercel.app", // for Vercel production
    // Extra comma-separated origins, e.g. preview deployments
    ...(process.env.CORS_ORIGINS?.split(",").map((o) => o.trim()).filter(Boolean) ?? []),
];
exports.app = (0, express_1.default)();
exports.app.use("/api-docs", swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.default));
exports.app.use(express_1.default.json());
exports.app.use((0, cors_1.default)({
    origin: (origin, callback) => {
        // Allow requests with no origin like mobile apps or curl requests
        if (!origin)
            return callback(null, true);
        if (allowedOrigins.indexOf(origin) === -1) {
            const msg = "The CORS policy for this site does not allow access from the specified origin.";
            return callback(new Error(msg), false);
        }
        return callback(null, true);
    },
    methods: ["GET", "POST", "PATCH", "DELETE"],
    credentials: true, // Include credentials if needed (cookies, etc.)
}));
// Simple health check (no database needed)
exports.app.get("/api/health", (_req, res) => {
    res.status(200).json({ status: "ok" });
});
// Make sure the database is connected before handling API requests
exports.app.use("/api", async (_req, res, next) => {
    try {
        await (0, db_1.connectDB)();
        next();
    }
    catch (err) {
        console.error("MongoDB connection error:", err instanceof Error ? err.message : String(err));
        res.status(503).json({ error: "Database unavailable" });
    }
});
// Routes
exports.app.use("/api/auth", auth_routes_1.authRoutes);
exports.app.use("/api/homes", homes_routes_1.homeRoutes);
exports.app.use("/api/reservation", reservation_routes_1.reservationRoutes);
exports.app.use("/api/user", user_routes_1.userRoutes);
exports.app.use("/api/images", image_route_1.uploadRoutes);
exports.app.use("/api/chat", chat_router_1.default);
exports.app.use("/api/notification", notification_routes_1.default);
// Catch-all error handler so a failing request returns 500 instead of crashing
exports.app.use((err, req, res, next) => {
    console.error(`Unhandled error on ${req.method} ${req.originalUrl}:`, err);
    if (res.headersSent)
        return next(err);
    res.status(500).json({ error: "Internal server error" });
});
exports.default = exports.app;
