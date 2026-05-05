"use client";

import { useState, useEffect, useRef, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Zap, RefreshCw, Trophy, Users, Crown, Clock, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useMultiplayer } from "@/hooks/useMultiplayer";
import { BackgroundEffect } from "@/components/BackgroundEffect";
import { Button } from "@/components/Button";
import { sounds } from "@/lib/sounds";
import confetti from "canvas-confetti";

type LocalGameState = "menu" | "waiting" | "countdown" | "ready" | "signal" | "result" | "early";

// Wrapper component with Suspense boundary
export default function ReactionDuel() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">
      <div className="w-16 h-16 border-4 border-white/10 border-t-neon-green rounded-full animate-spin" />
    </div>}>
      <ReactionDuelContent />
    </Suspense>
  );
}

function ReactionDuelContent() {
  const searchParams = useSearchParams();
  const multiplayer = useMultiplayer();
  const [localState, setLocalState] = useState<LocalGameState>("menu");
  const [startTime, setStartTime] = useState<number>(0);
  const [myReactionTime, setMyReactionTime] = useState<number | null>(null);
  const [showNameInput, setShowNameInput] = useState(false);
  const [tempName, setTempName] = useState("");
  const [mode, setMode] = useState<"solo" | "multiplayer" | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Handle query params on mount
  useEffect(() => {
    const name = searchParams.get("name");
    const modeParam = searchParams.get("mode");
    const code = searchParams.get("code");

    if (code) {
      // Join room with code - need to ask for name first if not provided
      if (name) {
        setTempName(name);
        setMode("multiplayer");
        multiplayer.joinRoom(name, code);
      } else {
        setShowNameInput(true);
      }
    } else if (name && modeParam === "quick") {
      // Quick match with name
      setTempName(name);
      setMode("multiplayer");
      multiplayer.quickMatch(name);
    } else if (name && modeParam === "create") {
      // Create room with name
      setTempName(name);
      setMode("multiplayer");
      multiplayer.createRoom(name);
    }
  }, [searchParams]);

  // Sync local state with multiplayer room state
  useEffect(() => {
    if (!multiplayer.room) {
      if (mode === "multiplayer") {
        setLocalState("menu");
      }
      return;
    }

    const roomState = multiplayer.room.gameState;
    if (roomState === "waiting") {
      setLocalState("waiting");
    } else if (roomState === "countdown") {
      setLocalState("countdown");
    } else if (roomState === "ready") {
      setLocalState("ready");
    } else if (roomState === "signal") {
      if (localState !== "signal") {
        setLocalState("signal");
        setStartTime(performance.now());
        sounds.play("go");
      }
    } else if (roomState === "finished") {
      setLocalState("result");
    }
  }, [multiplayer.room, localState, mode]);

  // Handle signal timing
  useEffect(() => {
    if (multiplayer.room?.gameState === "ready" && multiplayer.room.signalTime) {
      const delay = multiplayer.room.signalTime - Date.now();
      if (delay > 0) {
        timerRef.current = setTimeout(() => {
          // Signal will come from server via socket event
        }, delay);
      }
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [multiplayer.room]);

  const handleClick = () => {
    if (mode === "solo") {
      handleSoloClick();
    } else if (mode === "multiplayer" && multiplayer.room) {
      handleMultiplayerClick();
    }
  };

  const handleSoloClick = () => {
    if (localState === "menu" || localState === "result" || localState === "early") {
      startSoloGame();
      return;
    }

    if (localState === "ready") {
      if (timerRef.current) clearTimeout(timerRef.current);
      setLocalState("early");
      sounds.play("click");
      return;
    }

    if (localState === "signal") {
      const endTime = performance.now();
      const time = Math.round(endTime - startTime);
      setMyReactionTime(time);
      setLocalState("result");
      sounds.play("win");
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ["#4ade80", "#a855f7", "#06b6d4"],
      });
    }
  };

  const handleMultiplayerClick = () => {
    if (localState === "ready") {
      multiplayer.recordEarlyClick();
      setLocalState("early");
      sounds.play("click");
      return;
    }

    if (localState === "signal") {
      const endTime = performance.now();
      const time = Math.round(endTime - startTime);
      setMyReactionTime(time);
      multiplayer.recordReactionTime(time);
      sounds.play("win");
    }
  };

  const startSoloGame = () => {
    setLocalState("ready");
    setMyReactionTime(null);
    const delay = Math.random() * 3500 + 1500;
    timerRef.current = setTimeout(() => {
      setLocalState("signal");
      setStartTime(performance.now());
      sounds.play("go");
    }, delay);
  };

  const handleQuickMatch = () => {
    if (!tempName.trim()) {
      setShowNameInput(true);
      return;
    }
    // Name already exists, proceed directly
    setMode("multiplayer");
    multiplayer.quickMatch(tempName);
  };

  const handleCreateRoom = () => {
    if (!tempName.trim()) {
      setShowNameInput(true);
      return;
    }
    setMode("multiplayer");
    multiplayer.createRoom(tempName);
  };

  const handleNameSubmitFromModal = () => {
    if (!tempName.trim()) return;
    setShowNameInput(false);
    setMode("multiplayer");
    
    // Check if we came from a join link (has code param)
    // Use window.location to get code if searchParams not available
    const urlParams = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const code = urlParams?.get("code") ?? searchParams.get("code");
    if (code) {
      multiplayer.joinRoom(tempName, code);
    } else {
      // Default to quick match
      multiplayer.quickMatch(tempName);
    }
  };

  const handleSoloMode = () => {
    setMode("solo");
    setLocalState("menu");
  };

  const handleRematch = () => {
    if (mode === "solo") {
      setMyReactionTime(null);
      setLocalState("menu");
    } else {
      multiplayer.rematch();
      setMyReactionTime(null);
    }
  };

  const handleBack = () => {
    if (mode === "multiplayer") {
      multiplayer.leaveRoom();
    }
    setMode(null);
    setLocalState("menu");
    setMyReactionTime(null);
    setShowNameInput(false);
    setTempName("");
  };

  const handleReadyToggle = () => {
    const me = multiplayer.room?.players.find((p) => p.name === multiplayer.playerName);
    multiplayer.setReady(!me?.isReady);
  };

  const getOpponent = () => {
    return multiplayer.room?.players.find((p) => p.name !== multiplayer.playerName);
  };

  const getMe = () => {
    return multiplayer.room?.players.find((p) => p.name === multiplayer.playerName);
  };

  const isWinner = () => {
    if (!multiplayer.gameResult) return false;
    return multiplayer.gameResult.winner?.name === multiplayer.playerName;
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      <BackgroundEffect />

      {/* Back Button */}
      <div className="absolute top-8 left-8 z-50">
        <Button
          variant="glass"
          size="sm"
          onClick={handleBack}
          className="flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Exit
        </Button>
      </div>

      {/* Connection Status */}
      {mode === "multiplayer" && (
        <div className="absolute top-8 right-8 z-50">
          <div
            className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold ${
              multiplayer.connected
                ? "bg-neon-green/20 text-neon-green"
                : "bg-neon-pink/20 text-neon-pink"
            }`}
          >
            <div
              className={`w-2 h-2 rounded-full ${
                multiplayer.connected ? "bg-neon-green animate-pulse" : "bg-neon-pink"
              }`}
            />
            {multiplayer.connected ? "CONNECTED" : "OFFLINE"}
          </div>
        </div>
      )}

      {/* Error Display */}
      {multiplayer.error && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="absolute top-24 left-1/2 -translate-x-1/2 z-50 glass px-6 py-3 rounded-xl border-neon-pink/30 bg-neon-pink/10"
        >
          <div className="flex items-center gap-2 text-neon-pink text-sm">
            <AlertCircle className="w-4 h-4" />
            {multiplayer.error}
          </div>
        </motion.div>
      )}

      <main
        className="w-full h-full min-h-screen flex items-center justify-center cursor-pointer select-none"
        onClick={handleClick}
      >
        <AnimatePresence mode="wait">
          {/* Mode Selection / Name Input */}
          {mode === null && (
            <motion.div
              key="mode-select"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center px-6"
            >
              <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-8 animate-float">
                <Zap className="w-10 h-10 text-neon-green" />
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white mb-4">REACTION DUEL</h1>
              <p className="text-white/40 mb-8">Test your reflexes against yourself or others.</p>

              {showNameInput ? (
                <div className="glass p-6 rounded-2xl border-white/10 max-w-sm mx-auto mb-6">
                  <input
                    type="text"
                    value={tempName}
                    onChange={(e) => setTempName(e.target.value)}
                    placeholder="Enter your name..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-white/30 focus:outline-none focus:border-neon-green/50 mb-4"
                    onClick={(e) => e.stopPropagation()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && tempName.trim()) {
                        e.preventDefault();
                        handleNameSubmitFromModal();
                      }
                    }}
                    autoFocus
                  />
                  <Button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleNameSubmitFromModal();
                    }}
                    disabled={!tempName.trim()}
                    className="w-full"
                  >
                    Continue
                  </Button>
                </div>
              ) : null}

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                  variant="secondary"
                  size="xl"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSoloMode();
                  }}
                >
                  Solo Practice
                </Button>
                <Button
                  size="xl"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleQuickMatch();
                  }}
                >
                  Quick Match
                </Button>
              </div>

              <div className="mt-8 flex items-center justify-center gap-2 text-white/30 text-sm">
                <Users className="w-4 h-4" />
                <span>{multiplayer.connected ? "Multiplayer online" : "Connecting..."}</span>
              </div>
            </motion.div>
          )}

          {/* Solo Mode Menu */}
          {mode === "solo" && localState === "menu" && (
            <motion.div
              key="solo-menu"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="text-center"
            >
              <div className="w-20 h-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center mx-auto mb-8 animate-float">
                <Zap className="w-10 h-10 text-neon-green" />
              </div>
              <h1 className="text-4xl md:text-6xl font-black text-white mb-4">SOLO MODE</h1>
              <p className="text-white/40 mb-12">Click anywhere to start the challenge.</p>
              <div className="text-xs font-bold tracking-[0.2em] text-white/20 uppercase">
                Ready to test your limits?
              </div>
            </motion.div>
          )}

          {/* Multiplayer Waiting Room */}
          {mode === "multiplayer" && localState === "waiting" && (
            <motion.div
              key="waiting-room"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center px-6"
            >
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4">WAITING ROOM</h2>

              {multiplayer.room && (
                <>
                  <div className="glass p-6 rounded-2xl border-white/10 max-w-md mx-auto mb-8">
                    <div className="text-white/40 text-sm mb-2">Room Code</div>
                    <div className="text-4xl font-black text-neon-cyan tracking-[0.3em]">
                      {multiplayer.room.code}
                    </div>
                    <p className="text-white/30 text-xs mt-2">Share this code with a friend</p>
                  </div>

                  <div className="flex flex-col gap-3 max-w-sm mx-auto mb-8">
                    {multiplayer.room.players.map((player) => (
                      <div
                        key={player.id}
                        className={`glass px-6 py-4 rounded-xl border-white/10 flex items-center justify-between ${
                          player.name === multiplayer.playerName ? "border-neon-green/30" : ""
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center">
                            {player.name === multiplayer.playerName ? (
                              <span className="text-neon-green text-xs">YOU</span>
                            ) : (
                              <Users className="w-5 h-5 text-white/50" />
                            )}
                          </div>
                          <span className="font-bold text-white">{player.name}</span>
                        </div>
                        {player.isReady ? (
                          <span className="text-neon-green text-sm font-bold">READY</span>
                        ) : (
                          <span className="text-white/30 text-sm">Waiting...</span>
                        )}
                      </div>
                    ))}

                    {/* Empty slot */}
                    {multiplayer.room.players.length < 2 && (
                      <div className="glass px-6 py-4 rounded-xl border-white/10 border-dashed flex items-center justify-center text-white/30">
                        <span className="text-sm">Waiting for opponent...</span>
                      </div>
                    )}
                  </div>

                  {multiplayer.room.players.length === 2 && (
                    <Button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleReadyToggle();
                      }}
                      variant={getMe()?.isReady ? "primary" : "secondary"}
                      size="xl"
                    >
                      {getMe()?.isReady ? "READY!" : "CLICK WHEN READY"}
                    </Button>
                  )}
                </>
              )}

              {!multiplayer.room && (
                <div className="text-white/40">
                  <div className="w-16 h-16 border-4 border-white/10 border-t-neon-green rounded-full animate-spin mx-auto mb-4" />
                  <p>Finding a match...</p>
                </div>
              )}
            </motion.div>
          )}

          {/* Countdown */}
          {localState === "countdown" && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.5 }}
              className="text-center"
            >
              <div className="text-8xl md:text-[12rem] font-black text-neon-cyan">
                {multiplayer.countdown || 3}
              </div>
              <p className="text-white/40 text-xl mt-4">Get ready...</p>
            </motion.div>
          )}

          {/* Ready Phase (waiting for signal) */}
          {localState === "ready" && (
            <motion.div
              key="ready"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center"
            >
              <div className="text-6xl md:text-8xl font-black text-white/20 animate-pulse">
                WAIT FOR <span className="text-neon-cyan">GREEN...</span>
              </div>
              <p className="text-white/30 mt-8">Click when you see the green screen!</p>
            </motion.div>
          )}

          {/* Signal Phase */}
          {localState === "signal" && (
            <motion.div
              key="signal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="fixed inset-0 bg-neon-green/90 z-40 flex items-center justify-center"
            >
              <div className="text-8xl md:text-[12rem] font-black text-black">CLICK!</div>
              <motion.div
                initial={{ scale: 0, opacity: 0.5 }}
                animate={{ scale: 4, opacity: 0 }}
                transition={{ duration: 0.5 }}
                className="absolute w-64 h-64 bg-white rounded-full"
              />
            </motion.div>
          )}

          {/* Early Click */}
          {localState === "early" && (
            <motion.div
              key="early"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center"
            >
              <div className="text-6xl md:text-8xl font-black text-neon-pink mb-4">TOO EARLY!</div>
              <p className="text-white/40 mb-8">
                {mode === "multiplayer"
                  ? "You clicked before the signal. Waiting for opponent..."
                  : "Wait for the signal next time."}
              </p>
              {mode === "solo" && (
                <div className="flex items-center justify-center gap-2 text-white/20 text-sm">
                  <RefreshCw className="w-4 h-4" /> Click to retry
                </div>
              )}
            </motion.div>
          )}

          {/* Solo Result */}
          {mode === "solo" && localState === "result" && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center"
            >
              <div className="text-neon-green text-sm font-bold uppercase tracking-widest mb-4">
                Challenge Complete
              </div>
              <div className="text-8xl md:text-[10rem] font-black text-white mb-8 leading-none">
                {myReactionTime}
                <span className="text-4xl md:text-6xl text-white/30">ms</span>
              </div>

              <div className="flex items-center justify-center gap-4">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRematch();
                  }}
                  size="lg"
                >
                  TRY AGAIN
                </Button>
                <Button
                  variant="glass"
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = "/leaderboard";
                  }}
                >
                  LEADERBOARD
                </Button>
              </div>
            </motion.div>
          )}

          {/* Multiplayer Result */}
          {mode === "multiplayer" && localState === "result" && multiplayer.gameResult && (
            <motion.div
              key="result-multi"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center px-6"
            >
              <div className="mb-8">
                {isWinner() ? (
                  <>
                    <div className="text-neon-green text-sm font-bold uppercase tracking-widest mb-2">
                      VICTORY
                    </div>
                    <Crown className="w-16 h-16 text-neon-green mx-auto" />
                  </>
                ) : multiplayer.gameResult.isDraw ? (
                  <div className="text-white/60 text-sm font-bold uppercase tracking-widest">DRAW</div>
                ) : (
                  <>
                    <div className="text-neon-pink text-sm font-bold uppercase tracking-widest mb-2">
                      DEFEAT
                    </div>
                    <div className="text-4xl">😔</div>
                  </>
                )}
              </div>

              <div className="glass p-6 rounded-2xl border-white/10 max-w-md mx-auto mb-8">
                <div className="grid grid-cols-2 gap-4">
                  {multiplayer.gameResult.players.map((player) => (
                    <div
                      key={player.id}
                      className={`p-4 rounded-xl ${
                        player.name === multiplayer.gameResult?.winner?.name
                          ? "bg-neon-green/20 border border-neon-green/30"
                          : "bg-white/5 border border-white/10"
                      }`}
                    >
                      <div className="text-white/40 text-xs mb-1">
                        {player.name === multiplayer.playerName ? "YOU" : player.name}
                      </div>
                      <div className="text-3xl font-black text-white">
                        {player.reactionTime === 999999 ? (
                          <span className="text-neon-pink text-xl">DQ</span>
                        ) : (
                          <>{player.reactionTime}ms</>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-center gap-4">
                <Button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRematch();
                  }}
                  size="lg"
                >
                  REMATCH
                </Button>
                <Button
                  variant="glass"
                  size="lg"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.location.href = "/play";
                  }}
                >
                  LOBBY
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Background breathing effect */}
      <div
        className={`fixed inset-0 -z-10 transition-opacity duration-1000 ${
          localState === "ready" ? "opacity-20" : "opacity-0"
        }`}
        style={{
          background: "radial-gradient(circle, rgba(6, 182, 212, 0.2) 0%, transparent 70%)",
        }}
      />
    </div>
  );
}

