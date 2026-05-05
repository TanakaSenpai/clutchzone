/**
 * Socket.io server initialization for multiplayer games
 * Compatible with Next.js App Router
 */

import { Server as NetServer } from "http";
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
} from "./matchmaking";

// Global socket server instance to prevent multiple instances in dev
let io: SocketIOServer | null = null;

export type SocketServerOptions = {
  httpServer: NetServer;
  path?: string;
};

/**
 * Initialize Socket.io server
 */
export function initSocketServer({ httpServer, path = "/api/socket" }: SocketServerOptions): SocketIOServer {
  if (io) {
    return io;
  }

  io = new SocketIOServer(httpServer, {
    path,
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  io.on("connection", (socket) => {
    console.log(`Player connected: ${socket.id}`);

    // Quick match - find or create game
    socket.on("quick-match", (data: { playerName: string }) => {
      try {
        const { room, isNewRoom } = findMatch(socket.id, data.playerName);
        const roomInfo = getRoomInfo(room);

        socket.join(room.id);
        socket.emit("room-joined", { room: roomInfo, isHost: isNewRoom });

        // Notify other player if joining existing room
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

    // Create private room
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

    // Join private room by code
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

        // Notify host
        socket.to(result.room.id).emit("player-joined", {
          player: roomInfo.players.find((p) => p.name === data.playerName),
          room: roomInfo,
        });
      } catch (error) {
        socket.emit("error", { message: "Failed to join room" });
      }
    });

    // Player ready toggle
    socket.on("player-ready", (data: { isReady: boolean }) => {
      try {
        const room = setPlayerReady(socket.id, data.isReady);
        if (!room) return;

        const roomInfo = getRoomInfo(room);
        io?.to(room.id).emit("room-updated", { room: roomInfo });

        // Start countdown if both ready
        if (room.gameState === "countdown") {
          startCountdown(room.id);
        }
      } catch (error) {
        socket.emit("error", { message: "Failed to update ready state" });
      }
    });

    // Start game signal (host only)
    socket.on("start-signal", () => {
      try {
        const room = findRoomBySocketId(socket.id);
        if (!room) return;

        // Random delay between 1.5s and 4s
        const delay = Math.floor(Math.random() * 2500) + 1500;
        
        const updatedRoom = startSignal(socket.id, delay);
        if (!updatedRoom) return;

        const roomInfo = getRoomInfo(updatedRoom);
        io?.to(room.id).emit("signal-scheduled", {
          room: roomInfo,
          delay,
          signalAt: updatedRoom.signalTime,
        });

        // Send actual signal after delay
        setTimeout(() => {
          const currentRoom = findRoomBySocketId(socket.id);
          if (currentRoom && currentRoom.gameState === "ready") {
            currentRoom.gameState = "signal";
            io?.to(room.id).emit("signal-go", { room: getRoomInfo(currentRoom) });
          }
        }, delay);
      } catch (error) {
        socket.emit("error", { message: "Failed to start signal" });
      }
    });

    // Record reaction time
    socket.on("reaction-time", (data: { time: number }) => {
      try {
        const room = recordReactionTime(socket.id, data.time);
        if (!room) return;

        const roomInfo = getRoomInfo(room);
        io?.to(room.id).emit("player-reacted", { room: roomInfo });

        // Both players reacted - show results
        if (room.gameState === "finished") {
          const result = calculateResult(room);
          io?.to(room.id).emit("game-finished", { result, room: roomInfo });
        }
      } catch (error) {
        socket.emit("error", { message: "Failed to record reaction time" });
      }
    });

    // Early click (false start)
    socket.on("early-click", () => {
      try {
        const room = findRoomBySocketId(socket.id);
        if (!room) return;

        // Mark player as having a very slow time (DQ essentially)
        recordReactionTime(socket.id, 999999);
        io?.to(room.id).emit("player-early", { socketId: socket.id });
      } catch (error) {
        socket.emit("error", { message: "Failed to record early click" });
      }
    });

    // Rematch
    socket.on("rematch", () => {
      try {
        const room = resetRoom(socket.id);
        if (!room) return;

        const roomInfo = getRoomInfo(room);
        io?.to(room.id).emit("rematch-started", { room: roomInfo });
      } catch (error) {
        socket.emit("error", { message: "Failed to start rematch" });
      }
    });

    // Leave room
    socket.on("leave-room", () => {
      try {
        const room = leaveRoom(socket.id);
        if (room) {
          const roomInfo = getRoomInfo(room);
          io?.to(room.id).emit("player-left", { room: roomInfo, socketId: socket.id });
        }
        socket.leave(room?.id || "");
      } catch (error) {
        socket.emit("error", { message: "Failed to leave room" });
      }
    });

    // Disconnect
    socket.on("disconnect", () => {
      console.log(`Player disconnected: ${socket.id}`);
      const room = leaveRoom(socket.id);
      if (room && io) {
        const roomInfo = getRoomInfo(room);
        io.to(room.id).emit("player-left", { room: roomInfo, socketId: socket.id });
      }
    });
  });

  return io;
}

/**
 * Get existing socket server instance
 */
export function getSocketServer(): SocketIOServer | null {
  return io;
}

/**
 * Start countdown before signal phase
 * Counts 3, 2, 1 then starts the signal after a random delay
 */
function startCountdown(roomId: string) {
  const room = findRoomById(roomId);
  if (!room) return;

  let count = 3;
  
  // Countdown interval - emit each number
  const interval = setInterval(() => {
    io?.to(roomId).emit("countdown-started", { countdown: count });
    count--;
    
    if (count < 1) {
      clearInterval(interval);
      
      // Countdown done - transition to ready and schedule signal
      setTimeout(() => {
        // Move to ready state
        room.gameState = "ready";
        
        // Random delay between 1.5s and 4s
        const delay = Math.floor(Math.random() * 2500) + 1500;
        room.signalTime = Date.now() + delay;
        
        const roomInfo = getRoomInfo(room);
        io?.to(roomId).emit("signal-scheduled", {
          room: roomInfo,
          delay,
          signalAt: room.signalTime,
        });
        
        // Send actual signal after delay
        setTimeout(() => {
          if (room.gameState === "ready") {
            room.gameState = "signal";
            io?.to(roomId).emit("signal-go", { room: getRoomInfo(room) });
          }
        }, delay);
      }, 1000); // Wait 1 second after "1" before starting signal phase
    }
  }, 1000);
  
  // Emit initial 3 immediately
  io?.to(roomId).emit("countdown-started", { countdown: 3 });
}
