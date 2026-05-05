/**
 * Hook for managing multiplayer game state via Socket.io
 * Provides real-time synchronization between players
 */

import { useState, useEffect, useCallback, useRef } from "react";
import { io, Socket } from "socket.io-client";

type Player = {
  id: string;
  name: string;
  reactionTime: number | null;
  isReady: boolean;
};

type Room = {
  id: string;
  code: string;
  gameState: "waiting" | "countdown" | "ready" | "signal" | "finished";
  signalTime: number | null;
  countdownStart: number | null;
  players: Player[];
};

type GameResult = {
  winner: Player | null;
  players: Player[];
  isDraw: boolean;
};

type MultiplayerState = {
  socket: Socket | null;
  connected: boolean;
  room: Room | null;
  isHost: boolean;
  playerName: string;
  error: string | null;
  gameResult: GameResult | null;
  countdown: number | null;
};

type MultiplayerActions = {
  quickMatch: (name: string) => void;
  createRoom: (name: string) => void;
  joinRoom: (name: string, code: string) => void;
  setReady: (ready: boolean) => void;
  startSignal: () => void;
  recordReactionTime: (time: number) => void;
  recordEarlyClick: () => void;
  rematch: () => void;
  leaveRoom: () => void;
  setPlayerName: (name: string) => void;
};

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:3000";
const SOCKET_PATH = "/api/socket/io";

export function useMultiplayer(): MultiplayerState & MultiplayerActions {
  const [state, setState] = useState<MultiplayerState>({
    socket: null,
    connected: false,
    room: null,
    isHost: false,
    playerName: "",
    error: null,
    gameResult: null,
    countdown: null,
  });

  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize socket connection
  useEffect(() => {
    const socket = io(SOCKET_URL, {
      path: SOCKET_PATH,
      transports: ["websocket", "polling"],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    socket.on("connect", () => {
      setState((prev) => ({ ...prev, socket, connected: true, error: null }));
    });

    socket.on("disconnect", () => {
      setState((prev) => ({ ...prev, connected: false }));
    });

    socket.on("connect_error", (err) => {
      setState((prev) => ({ ...prev, error: `Connection error: ${err.message}` }));
    });

    // Room events
    socket.on("room-created", (data: { room: Room }) => {
      setState((prev) => ({
        ...prev,
        room: data.room,
        isHost: true,
        error: null,
        gameResult: null,
      }));
    });

    socket.on("room-joined", (data: { room: Room; isHost: boolean }) => {
      setState((prev) => ({
        ...prev,
        room: data.room,
        isHost: data.isHost,
        error: null,
        gameResult: null,
      }));
    });

    socket.on("player-joined", (data: { player: Player; room: Room }) => {
      setState((prev) => ({
        ...prev,
        room: data.room,
        error: null,
      }));
    });

    socket.on("room-updated", (data: { room: Room }) => {
      setState((prev) => ({ ...prev, room: data.room }));
    });

    socket.on("join-error", (data: { message: string }) => {
      setState((prev) => ({ ...prev, error: data.message }));
    });

    // Game events
    socket.on("countdown-started", (data: { countdown: number }) => {
      setState((prev) => ({ ...prev, countdown: data.countdown }));
      
      // Animate countdown
      let count = data.countdown;
      countdownTimerRef.current = setInterval(() => {
        count -= 1;
        if (count <= 0) {
          if (countdownTimerRef.current) {
            clearInterval(countdownTimerRef.current);
          }
          setState((prev) => ({ ...prev, countdown: null }));
        } else {
          setState((prev) => ({ ...prev, countdown: count }));
        }
      }, 1000);
    });

    socket.on("signal-scheduled", (data: { room: Room; delay: number; signalAt: number }) => {
      setState((prev) => ({ ...prev, room: data.room }));
    });

    socket.on("signal-go", (data: { room: Room }) => {
      setState((prev) => ({ ...prev, room: data.room }));
    });

    socket.on("player-reacted", (data: { room: Room }) => {
      setState((prev) => ({ ...prev, room: data.room }));
    });

    socket.on("player-early", (data: { socketId: string }) => {
      // Player clicked too early - will be handled by game logic
    });

    socket.on("game-finished", (data: { result: GameResult; room: Room }) => {
      setState((prev) => ({
        ...prev,
        room: data.room,
        gameResult: data.result,
      }));
    });

    socket.on("rematch-started", (data: { room: Room }) => {
      setState((prev) => ({
        ...prev,
        room: data.room,
        gameResult: null,
      }));
    });

    socket.on("player-left", (data: { room: Room; socketId: string }) => {
      setState((prev) => ({
        ...prev,
        room: data.room,
        gameResult: null,
      }));
    });

    socket.on("error", (data: { message: string }) => {
      setState((prev) => ({ ...prev, error: data.message }));
    });

    setState((prev) => ({ ...prev, socket }));

    return () => {
      if (countdownTimerRef.current) {
        clearInterval(countdownTimerRef.current);
      }
      socket.disconnect();
    };
  }, []);

  // Actions
  const quickMatch = useCallback(
    (name: string) => {
      state.socket?.emit("quick-match", { playerName: name });
      setState((prev) => ({ ...prev, playerName: name }));
    },
    [state.socket]
  );

  const createRoom = useCallback(
    (name: string) => {
      state.socket?.emit("create-room", { playerName: name });
      setState((prev) => ({ ...prev, playerName: name }));
    },
    [state.socket]
  );

  const joinRoom = useCallback(
    (name: string, code: string) => {
      state.socket?.emit("join-room", { playerName: name, code });
      setState((prev) => ({ ...prev, playerName: name }));
    },
    [state.socket]
  );

  const setReady = useCallback(
    (ready: boolean) => {
      state.socket?.emit("player-ready", { isReady: ready });
    },
    [state.socket]
  );

  const startSignal = useCallback(() => {
    state.socket?.emit("start-signal");
  }, [state.socket]);

  const recordReactionTime = useCallback(
    (time: number) => {
      state.socket?.emit("reaction-time", { time });
    },
    [state.socket]
  );

  const recordEarlyClick = useCallback(() => {
    state.socket?.emit("early-click");
  }, [state.socket]);

  const rematch = useCallback(() => {
    state.socket?.emit("rematch");
  }, [state.socket]);

  const leaveRoom = useCallback(() => {
    state.socket?.emit("leave-room");
    setState((prev) => ({
      ...prev,
      room: null,
      isHost: false,
      gameResult: null,
    }));
  }, [state.socket]);

  const setPlayerName = useCallback((name: string) => {
    setState((prev) => ({ ...prev, playerName: name }));
  }, []);

  return {
    ...state,
    quickMatch,
    createRoom,
    joinRoom,
    setReady,
    startSignal,
    recordReactionTime,
    recordEarlyClick,
    rematch,
    leaveRoom,
    setPlayerName,
  };
}
