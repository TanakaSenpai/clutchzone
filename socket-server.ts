/**
 * Standalone Socket.io server for Railway/Render deployment
 * This runs separately from the Next.js frontend
 */

import { createServer } from "http";
import { Server as SocketIOServer } from "socket.io";
import {
  createRoom,
  joinRoom,
  findMatch,
  findRoomBySocketId,
  findRoomById,
  setPlayerReady,
  startSignal,
  recordReactionTime,
  resetRoom,
  leaveRoom,
  getRoomInfo,
  calculateResult,
} from "./lib/multiplayer/matchmaking";

const PORT = parseInt(process.env.PORT || "3001", 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

// Create HTTP server
const httpServer = createServer((req, res) => {
  // Health check endpoint
  if (req.url === "/health") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ status: "ok", timestamp: Date.now() }));
    return;
  }

  res.writeHead(404);
  res.end("Not found");
});

// Initialize Socket.io
const io = new SocketIOServer(httpServer, {
  path: "/api/socket/io",
  cors: {
    origin: CORS_ORIGIN,
    methods: ["GET", "POST"],
    credentials: true,
  },
  pingTimeout: 60000,
  pingInterval: 25000,
});

io.on("connection", (socket) => {
  console.log(`Player connected: ${socket.id}`);

  socket.on("quick-match", (data: { playerName: string }) => {
    try {
      const { room, isNewRoom } = findMatch(socket.id, data.playerName);
      const roomInfo = getRoomInfo(room);

      socket.join(room.id);
      socket.emit("room-joined", { room: roomInfo, isHost: isNewRoom });

      if (!isNewRoom) {
        socket.to(room.id).emit("player-joined", {
          player: roomInfo.players.find((p) => p.name === data.playerName),
          room: roomInfo,
        });
      }
    } catch (error) {
      socket.emit("error", { message: "Failed to find match" });
    }
  });

  socket.on("create-room", (data: { playerName: string }) => {
    try {
      const room = createRoom(socket.id, data.playerName);
      const roomInfo = getRoomInfo(room);

      socket.join(room.id);
      socket.emit("room-created", { room: roomInfo });
    } catch (error) {
      socket.emit("error", { message: "Failed to create room" });
    }
  });

  socket.on("join-room", (data: { playerName: string; code: string }) => {
    try {
      const result = joinRoom(socket.id, data.playerName, data.code);

      if (!result.success || !result.room) {
        socket.emit("join-error", { message: result.error || "Failed to join room" });
        return;
      }

      const roomInfo = getRoomInfo(result.room);
      socket.join(result.room.id);
      socket.emit("room-joined", { room: roomInfo, isHost: false });

      socket.to(result.room.id).emit("player-joined", {
        player: roomInfo.players.find((p) => p.name === data.playerName),
        room: roomInfo,
      });
    } catch (error) {
      socket.emit("error", { message: "Failed to join room" });
    }
  });

  socket.on("player-ready", (data: { isReady: boolean }) => {
    try {
      const room = setPlayerReady(socket.id, data.isReady);
      if (!room) return;

      const roomInfo = getRoomInfo(room);
      io.to(room.id).emit("room-updated", { room: roomInfo });

      if (room.gameState === "countdown") {
        startCountdown(room.id);
      }
    } catch (error) {
      socket.emit("error", { message: "Failed to update ready state" });
    }
  });

  socket.on("start-signal", () => {
    try {
      const room = findRoomBySocketId(socket.id);
      if (!room) return;

      const delay = Math.floor(Math.random() * 2500) + 1500;
      const updatedRoom = startSignal(socket.id, delay);
      if (!updatedRoom) return;

      const roomInfo = getRoomInfo(updatedRoom);
      io.to(room.id).emit("signal-scheduled", {
        room: roomInfo,
        delay,
        signalAt: updatedRoom.signalTime,
      });

      setTimeout(() => {
        const currentRoom = findRoomBySocketId(socket.id);
        if (currentRoom && currentRoom.gameState === "ready") {
          currentRoom.gameState = "signal";
          io.to(room.id).emit("signal-go", { room: getRoomInfo(currentRoom) });
        }
      }, delay);
    } catch (error) {
      socket.emit("error", { message: "Failed to start signal" });
    }
  });

  socket.on("reaction-time", (data: { time: number }) => {
    try {
      const room = recordReactionTime(socket.id, data.time);
      if (!room) return;

      const roomInfo = getRoomInfo(room);
      io.to(room.id).emit("player-reacted", { room: roomInfo });

      if (room.gameState === "finished") {
        const result = calculateResult(room);
        io.to(room.id).emit("game-finished", { result, room: roomInfo });
      }
    } catch (error) {
      socket.emit("error", { message: "Failed to record reaction time" });
    }
  });

  socket.on("early-click", () => {
    try {
      const room = findRoomBySocketId(socket.id);
      if (!room) return;

      recordReactionTime(socket.id, 999999);
      io.to(room.id).emit("player-early", { socketId: socket.id });
    } catch (error) {
      socket.emit("error", { message: "Failed to record early click" });
    }
  });

  socket.on("rematch", () => {
    try {
      const room = resetRoom(socket.id);
      if (!room) return;

      const roomInfo = getRoomInfo(room);
      io.to(room.id).emit("rematch-started", { room: roomInfo });
    } catch (error) {
      socket.emit("error", { message: "Failed to start rematch" });
    }
  });

  socket.on("leave-room", () => {
    try {
      const room = leaveRoom(socket.id);
      if (room) {
        const roomInfo = getRoomInfo(room);
        io.to(room.id).emit("player-left", { room: roomInfo, socketId: socket.id });
      }
      socket.leave(room?.id || "");
    } catch (error) {
      socket.emit("error", { message: "Failed to leave room" });
    }
  });

  socket.on("disconnect", () => {
    console.log(`Player disconnected: ${socket.id}`);
    const room = leaveRoom(socket.id);
    if (room) {
      const roomInfo = getRoomInfo(room);
      io.to(room.id).emit("player-left", { room: roomInfo, socketId: socket.id });
    }
  });
});

function startCountdown(roomId: string) {
  const room = findRoomById(roomId);
  if (!room) return;

  let count = 3;
  io.to(roomId).emit("countdown-started", { countdown: 3 });

  const interval = setInterval(() => {
    count--;

    if (count < 1) {
      clearInterval(interval);

      setTimeout(() => {
        room.gameState = "ready";
        const delay = Math.floor(Math.random() * 2500) + 1500;
        room.signalTime = Date.now() + delay;

        const roomInfo = getRoomInfo(room);
        io.to(roomId).emit("signal-scheduled", {
          room: roomInfo,
          delay,
          signalAt: room.signalTime,
        });

        setTimeout(() => {
          if (room.gameState === "ready") {
            room.gameState = "signal";
            io.to(roomId).emit("signal-go", { room: getRoomInfo(room) });
          }
        }, delay);
      }, 1000);
    } else {
      io.to(roomId).emit("countdown-started", { countdown: count });
    }
  }, 1000);
}

httpServer.listen(PORT, () => {
  console.log(`🚀 Socket server running on port ${PORT}`);
  console.log(`📡 WebSocket path: /api/socket/io`);
  console.log(`❤️  Health check: http://localhost:${PORT}/health`);
});
