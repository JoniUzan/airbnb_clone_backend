"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Long-running server entry (local dev, Render, Docker).
// On Vercel, api/index.ts is used instead and this file is not run.
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const app_1 = require("./app");
const db_1 = require("./config/db");
const socket_1 = require("./socket");
const PORT = process.env.PORT || 3000;
const server = http_1.default.createServer(app_1.app);
const io = new socket_io_1.Server(server, {
    cors: {
        origin: true,
        methods: ["GET", "POST", "PATCH", "DELETE"],
    },
});
(0, socket_1.setupSocketIO)(io); // Set up Socket.IO
// Safety net: log unexpected async errors instead of letting Node exit with status 1
process.on("unhandledRejection", (reason) => {
    console.error("Unhandled promise rejection:", reason);
});
async function main() {
    await (0, db_1.connectDB)();
    server.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}
main().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
