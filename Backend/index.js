import cors from "cors";
import express from "express";
import { Server } from "socket.io";
import { createServer } from "http";

import { config } from "./config/index.js";

import aiRoutes from "./routes/aiRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";

import { errorHandler } from "./middleware/errorHandler.js";

import { registerAiSocket } from "./sockets/aiSocket.js";
import { registerStatsSocket, startStatsPolling } from "./sockets/statsSocket.js"
import { initLogger } from "./config/logger.js";

const app = express();
const server = createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

app.use(cors());
app.use(express.json());

initLogger(io);

// Sockets
io.on("connection", (socket) => {
    console.log("Client connected: ", socket.id);

    io.on("disconnect", () => {
        console.log("Client disconnected: ", socket.id);
    });
});

registerAiSocket(io);
registerStatsSocket(io);

// Polling
startStatsPolling(io);

// Routes
app.get("/", (req, res) => {
    res.json({ message: "Server running" });
});

app.use("/api/stats", statsRoutes);
app.use("/api/ai", aiRoutes);

app.use(errorHandler);

server.listen(config.port, () => console.log(`Server running on port: ${config.port}`));