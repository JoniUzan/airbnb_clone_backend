"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
// config/db.ts
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config(); // Load env vars
// Reuse one connection across requests. On Vercel each function instance
// stays warm between requests, so we must not reconnect every time.
let connectionPromise = null;
async function connectDB() {
    if (mongoose_1.default.connection.readyState === 1)
        return;
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
        throw new Error("MONGO_URI is not defined in the environment variables");
    }
    if (!connectionPromise) {
        connectionPromise = mongoose_1.default.connect(mongoUri).catch((err) => {
            connectionPromise = null; // allow a retry on the next request
            throw err;
        });
    }
    await connectionPromise;
    console.log("MongoDB connected");
}
