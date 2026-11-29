// Long-running server entry (local dev, Render, Docker).
// On Vercel, api/index.ts is used instead and this file is not run.
import http from "http";
import { Server } from "socket.io";
import { app } from "./app";
import { connectDB } from "./config/db";
import { setupSocketIO } from "./socket";

const PORT = process.env.PORT || 3000;

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: true,
    methods: ["GET", "POST", "PATCH", "DELETE"],
  },
});

setupSocketIO(io); // Set up Socket.IO

// Safety net: log unexpected async errors instead of letting Node exit with status 1
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

async function main() {
  await connectDB();
  server.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

main().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
