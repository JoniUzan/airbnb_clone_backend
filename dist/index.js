"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.io = void 0;
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const cors_1 = __importDefault(require("cors"));
const db_1 = require("./config/db");
const auth_routes_1 = require("./routes/auth-routes");
const homes_routes_1 = require("./routes/homes-routes");
const reservation_routes_1 = require("./routes/reservation-routes");
const user_routes_1 = require("./routes/user-routes");
const image_route_1 = require("./routes/image-route");
const chat_router_1 = __importDefault(require("./routes/chat-router"));
const notification_routes_1 = __importDefault(require("./routes/notification-routes"));
// import socketMiddleware from "./middelware/auth-req";
const socket_1 = require("./socket"); // Import the Socket.IO setup
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = __importDefault(require("./utils/swagger"));
const PORT = process.env.PORT || 3000;
const allowedOrigins = [
    "http://localhost:5173",
    "https://airbnb-clone-server-rpxv.onrender.com/api/homes/count",
    "http://localhost:3000", // for local development
    "https://airbnb-clone-frontend-self.vercel.app", // for Vercel production
];
const app = (0, express_1.default)();
const server = http_1.default.createServer(app);
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.default));
exports.io = new socket_io_1.Server(server, {
    cors: {
        origin: true, // Use the same allowedOrigins array
        methods: ["GET", "POST", "PATCH", "DELETE"],
    },
});
(0, socket_1.setupSocketIO)(exports.io); // Set up Socket.IO
async function main() {
    // Connect to database
    await (0, db_1.connectDB)();
    // Middleware
    app.use(express_1.default.json());
    app.use((0, cors_1.default)({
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
    // Routes
    app.use("/api/auth", auth_routes_1.authRoutes);
    app.use("/api/homes", homes_routes_1.homeRoutes);
    app.use("/api/reservation", reservation_routes_1.reservationRoutes);
    app.use("/api/user", user_routes_1.userRoutes);
    app.use("/api/images", image_route_1.uploadRoutes);
    app.use("/api/chat", chat_router_1.default);
    app.use('/api/notification', notification_routes_1.default);
    // Catch-all error handler so a failing request returns 500 instead of crashing
    app.use((err, req, res, next) => {
        console.error(`Unhandled error on ${req.method} ${req.originalUrl}:`, err);
        if (res.headersSent)
            return next(err);
        res.status(500).json({ error: "Internal server error" });
    });
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}
// Safety net: log unexpected async errors instead of letting Node exit with status 1
process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
});
main().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
