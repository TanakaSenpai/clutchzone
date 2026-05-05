"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Users, Plus, Hash, Swords, ArrowLeft, Zap } from "lucide-react";
import { Button } from "@/components/Button";
import Link from "next/link";
import { BackgroundEffect } from "@/components/BackgroundEffect";

export default function PlayLobby() {
  const [showNameInput, setShowNameInput] = useState(false);
  const [mode, setMode] = useState<"quick" | "create" | null>(null);
  const [tempName, setTempName] = useState("");
  const [roomCode, setRoomCode] = useState("");

  const handleQuickMatch = () => {
    if (!tempName.trim()) {
      setMode("quick");
      setShowNameInput(true);
      return;
    }
    // Navigate to game with name in query params
    window.location.href = `/games/reaction-duel?name=${encodeURIComponent(tempName)}&mode=quick`;
  };

  const handleCreateRoom = () => {
    if (!tempName.trim()) {
      setMode("create");
      setShowNameInput(true);
      return;
    }
    // Navigate to game with name in query params
    window.location.href = `/games/reaction-duel?name=${encodeURIComponent(tempName)}&mode=create`;
  };

  const handleNameSubmit = () => {
    if (!tempName.trim()) return;
    setShowNameInput(false);
    if (mode === "quick") {
      window.location.href = `/games/reaction-duel?name=${encodeURIComponent(tempName)}&mode=quick`;
    } else if (mode === "create") {
      window.location.href = `/games/reaction-duel?name=${encodeURIComponent(tempName)}&mode=create`;
    }
  };

  const handleJoinRoom = () => {
    if (!roomCode.trim()) return;
    // Navigate to game with room code
    window.location.href = `/games/reaction-duel?code=${encodeURIComponent(roomCode.trim().toUpperCase())}`;
  };

  return (
    <div className="relative min-h-screen pt-12 pb-32">
      <BackgroundEffect />

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        <Link 
          href="/" 
          className="inline-flex items-center gap-2 text-white/40 hover:text-white transition-colors mb-12 group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          Back to Home
        </Link>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass p-8 md:p-12 rounded-[2.5rem] border-white/5 shadow-2xl"
        >
          {/* Name Input Modal */}
          {showNameInput && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 glass p-6 rounded-2xl border-white/10"
            >
              <h3 className="text-white font-bold mb-4">
                {mode === "create" ? "Create Room" : "Quick Match"}
              </h3>
              <input
                type="text"
                value={tempName}
                onChange={(e) => setTempName(e.target.value)}
                placeholder="Enter your name..."
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 px-4 text-white placeholder:text-white/30 focus:outline-none focus:border-neon-green/50 mb-4"
                onKeyDown={(e) => e.key === "Enter" && tempName.trim() && handleNameSubmit()}
                autoFocus
              />
              <div className="flex gap-3">
                <Button
                  variant="glass"
                  onClick={() => setShowNameInput(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleNameSubmit}
                  disabled={!tempName.trim()}
                  className="flex-1"
                >
                  Continue
                </Button>
              </div>
            </motion.div>
          )}
          <div className="flex flex-col md:flex-row items-center justify-between gap-12 mb-16">
            <div className="text-center md:text-left">
              <h1 className="text-5xl font-black text-white mb-4 tracking-tight">GAME LOBBY</h1>
              <p className="text-white/40 max-w-md">
                Enter the arena. Compete in quick-fire micro-games and climb the ranks.
              </p>
            </div>
            
            <div className="relative group">
              <div className="absolute inset-0 bg-neon-green/20 rounded-full blur-2xl animate-pulse-glow" />
              <div className="relative w-24 h-24 rounded-full bg-neon-green/10 border border-neon-green/20 flex items-center justify-center">
                <Swords className="w-10 h-10 text-neon-green" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Quick Match */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="group relative p-8 rounded-3xl bg-neon-green/5 border border-neon-green/10 overflow-hidden cursor-pointer"
            >
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity">
                <Zap className="w-16 h-16 text-neon-green" />
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-white mb-2">Quick Match</h3>
                <p className="text-white/40 text-sm mb-8">Instant action. Match with any active player.</p>
                <Button
                  onClick={handleQuickMatch}
                  variant="primary"
                  size="xl"
                  className="w-full rounded-2xl"
                >
                  FIND MATCH
                </Button>
              </div>
            </motion.div>

            {/* Create Room */}
            <motion.div
              whileHover={{ scale: 1.02 }}
              className="group relative p-8 rounded-3xl bg-neon-purple/5 border border-neon-purple/10 overflow-hidden cursor-pointer"
            >
              <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity">
                <Plus className="w-16 h-16 text-neon-purple" />
              </div>
              <div className="relative z-10">
                <h3 className="text-2xl font-bold text-white mb-2">Create Room</h3>
                <p className="text-white/40 text-sm mb-8">Play with friends. Host a private match.</p>
                <Button
                  onClick={handleCreateRoom}
                  variant="purple"
                  size="xl"
                  className="w-full rounded-2xl"
                >
                  CREATE ROOM
                </Button>
              </div>
            </motion.div>
          </div>

          <div className="mt-8">
             {/* Join Room */}
             <div className="glass p-6 rounded-3xl border-white/5 flex flex-col sm:flex-row items-center gap-4">
               <div className="flex-1 w-full">
                 <div className="relative">
                   <Hash className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                   <input 
                    type="text" 
                    value={roomCode}
                    onChange={(e) => setRoomCode(e.target.value)}
                    placeholder="Enter Room Code..."
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-4 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-neon-cyan/50 transition-colors"
                    onKeyDown={(e) => e.key === "Enter" && roomCode.trim() && handleJoinRoom()}
                   />
                 </div>
               </div>
               <Button 
                 onClick={handleJoinRoom}
                 disabled={!roomCode.trim()}
                 variant="glass"
                 size="lg"
                 className="w-full sm:w-auto rounded-xl"
               >
                 JOIN ROOM
               </Button>
             </div>
          </div>

          <div className="mt-12 flex items-center justify-center gap-8 text-white/20">
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest">
              <Users className="w-4 h-4" /> 140 ONLINE
            </div>
            <div className="w-1 h-1 bg-white/10 rounded-full" />
            <div className="flex items-center gap-2 text-xs font-bold tracking-widest">
              <Swords className="w-4 h-4" /> 42 ACTIVE DUELS
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

