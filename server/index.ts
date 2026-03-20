import express from "express";
import { createServer } from "http";
import { WebSocketServer } from "ws";
import path from "path";
import { GameServer } from "./GameServer";

const app = express();
const PORT = parseInt(process.env.PORT || "3000");

// In production, serve the built Vite app
const staticPath = path.join(__dirname, "../web/dist");
app.use(express.static(staticPath));
app.get("/{*path}", (_req, res) => {
  res.sendFile(path.join(staticPath, "index.html"));
});

const httpServer = createServer(app);
const wss = new WebSocketServer({ server: httpServer, path: "/ws" });
const gameServer = new GameServer();

wss.on("connection", (ws) => {
  gameServer.handleConnection(ws);
});

httpServer.listen(PORT, () => {
  console.log(`Line Clash server running on http://localhost:${PORT}`);
});
