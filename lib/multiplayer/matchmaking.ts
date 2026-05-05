/**
 * Matchmaking service for multiplayer games
 * Manages rooms, player queue, and game state synchronization
 */

import { v4 as uuidv4 } from "uuid";

export type Player = {
  id: string;
  socketId: string;
  name: string;
  reactionTime: number | null;
  isReady: boolean;
};

export type Room = {
  id: string;
  code: string;
  players: Player[];
  gameState: "waiting" | "countdown" | "ready" | "signal" | "finished";
  signalTime: number | null;
  countdownStart: number | null;
  createdAt: number;
};

export type GameResult = {
  winner: Player | null;
  players: Player[];
  isDraw: boolean;
};

// In-memory storage
const rooms = new Map<string, Room>();
const playerQueue: string[] = []; // Array of socket IDs waiting for match
const socketToRoom = new Map<string, string>(); // socketId -> roomId

const ROOM_CODE_LENGTH = 6;

/**
 * Generate a random room code
 */
function generateRoomCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // Removed confusing chars
  let code = "";
  for (let i = 0; i < ROOM_CODE_LENGTH; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Find room by code
 */
export function findRoomByCode(code: string): Room | undefined {
  return Array.from(rooms.values()).find((room) => room.code === code.toUpperCase());
}

/**
 * Find room by player socket ID
 */
export function findRoomBySocketId(socketId: string): Room | undefined {
  const roomId = socketToRoom.get(socketId);
  if (!roomId) return undefined;
  return rooms.get(roomId);
}

/**
 * Find room by ID
 */
export function findRoomById(roomId: string): Room | undefined {
  return rooms.get(roomId);
}

/**
 * Create a new room
 */
export function createRoom(hostSocketId: string, hostName: string): Room {
  const roomId = uuidv4();
  let code = generateRoomCode();
  
  // Ensure unique code
  while (findRoomByCode(code)) {
    code = generateRoomCode();
  }

  const room: Room = {
    id: roomId,
    code,
    players: [
      {
        id: uuidv4(),
        socketId: hostSocketId,
        name: hostName,
        reactionTime: null,
        isReady: false,
      },
    ],
    gameState: "waiting",
    signalTime: null,
    countdownStart: null,
    createdAt: Date.now(),
  };

  rooms.set(roomId, room);
  socketToRoom.set(hostSocketId, roomId);

  return room;
}

/**
 * Join an existing room by code
 */
export function joinRoom(
  socketId: string,
  playerName: string,
  code: string
): { success: boolean; room?: Room; error?: string } {
  const room = findRoomByCode(code);
  
  if (!room) {
    return { success: false, error: "Room not found" };
  }

  if (room.players.length >= 2) {
    return { success: false, error: "Room is full" };
  }

  if (room.gameState !== "waiting") {
    return { success: false, error: "Game already in progress" };
  }

  const player: Player = {
    id: uuidv4(),
    socketId,
    name: playerName,
    reactionTime: null,
    isReady: false,
  };

  room.players.push(player);
  socketToRoom.set(socketId, room.id);

  return { success: true, room };
}

/**
 * Find or create match via matchmaking queue
 */
export function findMatch(socketId: string, playerName: string): { room: Room; isNewRoom: boolean } {
  // Look for an available room with 1 player waiting
  const availableRoom = Array.from(rooms.values()).find(
    (room) => room.players.length === 1 && room.gameState === "waiting" && !room.code.startsWith("PRIV")
  );

  if (availableRoom) {
    const player: Player = {
      id: uuidv4(),
      socketId,
      name: playerName,
      reactionTime: null,
      isReady: false,
    };
    availableRoom.players.push(player);
    socketToRoom.set(socketId, availableRoom.id);
    return { room: availableRoom, isNewRoom: false };
  }

  // Create new room for quick match
  const room = createRoom(socketId, playerName);
  return { room, isNewRoom: true };
}

/**
 * Set player ready state
 */
export function setPlayerReady(socketId: string, isReady: boolean): Room | undefined {
  const room = findRoomBySocketId(socketId);
  if (!room) return undefined;

  const player = room.players.find((p) => p.socketId === socketId);
  if (player) {
    player.isReady = isReady;
  }

  // Check if all players are ready
  const allReady = room.players.length === 2 && room.players.every((p) => p.isReady);
  if (allReady && room.gameState === "waiting") {
    room.gameState = "countdown";
    room.countdownStart = Date.now();
  }

  return room;
}

/**
 * Start the game signal phase
 */
export function startSignal(socketId: string, delay: number): Room | undefined {
  const room = findRoomBySocketId(socketId);
  if (!room) return undefined;

  // Only host can start signal
  if (room.players[0]?.socketId !== socketId) return room;

  room.gameState = "ready";
  room.signalTime = Date.now() + delay;

  return room;
}

/**
 * Record player reaction time
 */
export function recordReactionTime(socketId: string, reactionTime: number): Room | undefined {
  const room = findRoomBySocketId(socketId);
  if (!room) return undefined;

  const player = room.players.find((p) => p.socketId === socketId);
  if (player) {
    player.reactionTime = reactionTime;
  }

  // Check if both players have recorded times
  const allRecorded = room.players.length === 2 && room.players.every((p) => p.reactionTime !== null);
  if (allRecorded) {
    room.gameState = "finished";
  }

  return room;
}

/**
 * Calculate game result
 */
export function calculateResult(room: Room): GameResult {
  const [p1, p2] = room.players;
  
  if (!p1?.reactionTime || !p2?.reactionTime) {
    return { winner: null, players: room.players, isDraw: false };
  }

  if (p1.reactionTime === p2.reactionTime) {
    return { winner: null, players: room.players, isDraw: true };
  }

  const winner = p1.reactionTime < p2.reactionTime ? p1 : p2;
  return { winner, players: room.players, isDraw: false };
}

/**
 * Reset room for rematch
 */
export function resetRoom(socketId: string): Room | undefined {
  const room = findRoomBySocketId(socketId);
  if (!room) return undefined;

  room.gameState = "waiting";
  room.signalTime = null;
  room.countdownStart = null;
  room.players.forEach((p) => {
    p.reactionTime = null;
    p.isReady = false;
  });

  return room;
}

/**
 * Leave room
 */
export function leaveRoom(socketId: string): Room | undefined {
  const room = findRoomBySocketId(socketId);
  if (!room) return undefined;

  room.players = room.players.filter((p) => p.socketId !== socketId);
  socketToRoom.delete(socketId);

  // Clean up empty rooms
  if (room.players.length === 0) {
    rooms.delete(room.id);
    return undefined;
  }

  // Reset game state if someone leaves mid-game
  if (room.gameState !== "waiting") {
    room.gameState = "waiting";
    room.signalTime = null;
    room.countdownStart = null;
    room.players.forEach((p) => {
      p.reactionTime = null;
      p.isReady = false;
    });
  }

  return room;
}

/**
 * Get room info for client (sanitized)
 */
export function getRoomInfo(room: Room) {
  return {
    id: room.id,
    code: room.code,
    gameState: room.gameState,
    signalTime: room.signalTime,
    countdownStart: room.countdownStart,
    players: room.players.map((p) => ({
      id: p.id,
      name: p.name,
      reactionTime: p.reactionTime,
      isReady: p.isReady,
    })),
  };
}
