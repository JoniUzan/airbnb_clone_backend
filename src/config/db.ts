// config/db.ts
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); // Load env vars

// Reuse one connection across requests. On Vercel each function instance
// stays warm between requests, so we must not reconnect every time.
let connectionPromise: Promise<typeof mongoose> | null = null;

export async function connectDB(): Promise<void> {
  if (mongoose.connection.readyState === 1) return;

  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI is not defined in the environment variables");
  }

  if (!connectionPromise) {
    connectionPromise = mongoose.connect(mongoUri).catch((err) => {
      connectionPromise = null; // allow a retry on the next request
      throw err;
    });
  }

  await connectionPromise;
  console.log("MongoDB connected");
}
