"use client";

import { motion } from "framer-motion";
import { Zap, Timer, BarChart3, Users, ChevronRight } from "lucide-react";
import { useMouseGlow } from "@/hooks/useMouseGlow";
import { MagneticButton } from "@/components/MagneticButton";
import { GameCard } from "@/components/GameCard";
import { BackgroundEffect } from "@/components/BackgroundEffect";
import Link from "next/link";

export default function Home() {
  const { x, y } = useMouseGlow();

  const games = [
    {
      title: "Reaction Duel",
      description: "Test your lightning-fast reflexes against others in a high-stakes timing battle.",
      href: "/games/reaction-duel",
      color: "#4ade80",
      icon: <Zap className="w-6 h-6" />,
      image: "",
    },
    {
      title: "Grid Master",
      description: "Click the targets as fast as possible in an ever-accelerating grid. Precision is key.",
      href: "/play",
      color: "#a855f7",
      icon: <Timer className="w-6 h-6" />,
      image: "",
    },
    {
      title: "Sound Sync",
      description: "React to auditory cues. The ultimate test for your brain-to-hand coordination.",
      href: "/play",
      color: "#06b6d4",
      icon: <BarChart3 className="w-6 h-6" />,
      image: "",
    },
  ];

  return (
    <div className="relative min-h-screen">
      {/* Interactive Background Glow */}
      <div 
        className="pointer-events-none fixed inset-0 z-0 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle 600px at ${x}px ${y}px, rgba(74, 222, 128, 0.05), transparent 80%)`,
        }}
      />
      
      <BackgroundEffect />

      <div className="max-w-7xl mx-auto px-6 relative z-10 pt-20 pb-32">
        {/* Hero Section */}
        <section className="flex flex-col items-center text-center mb-32">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 mb-8"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-neon-green opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-neon-green"></span>
            </span>
            <span className="text-[10px] font-bold uppercase tracking-widest text-white/50">
              Live Arena Now Open
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-6xl md:text-8xl font-black mb-6 tracking-tight leading-[0.9]"
          >
            TEST YOUR <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-green via-neon-cyan to-neon-purple">
              REFLEXES.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-lg md:text-xl text-white/50 max-w-2xl mb-12"
          >
            Enter the ultimate competitive micro-game arena. Instant matches, lightning-fast play, and no friction. Prove your speed on the leaderboard.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row items-center gap-6"
          >
            <Link href="/play">
              <MagneticButton className="px-10 py-5 bg-neon-green text-black rounded-2xl text-lg hover:scale-105 active:scale-95 shadow-[0_0_30px_rgba(74,222,128,0.3)]">
                PLAY NOW
              </MagneticButton>
            </Link>
            <Link href="/leaderboard" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors group">
              View Leaderboards <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </motion.div>
        </section>

        {/* Stats / Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-32">
          {[
            { label: "Active Players", value: "1,240", icon: <Users className="w-4 h-4" /> },
            { label: "Games Played", value: "450k+", icon: <Timer className="w-4 h-4" /> },
            { label: "Avg Reaction", value: "215ms", icon: <Zap className="w-4 h-4" /> },
            { label: "Servers", value: "Global", icon: <BarChart3 className="w-4 h-4" /> },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className="glass p-6 rounded-2xl border-white/5"
            >
              <div className="flex items-center gap-2 text-white/30 text-xs font-bold uppercase tracking-wider mb-2">
                {stat.icon} {stat.label}
              </div>
              <div className="text-2xl font-bold text-white">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Game Grid */}
        <section id="games">
          <div className="flex items-end justify-between mb-12">
            <div>
              <h2 className="text-3xl font-bold text-white mb-2">The Arena</h2>
              <p className="text-white/40">Choose your challenge. Micro-games built for speed.</p>
            </div>
            <Link href="/play" className="text-neon-green text-sm font-bold hover:underline">
              View All Games
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {games.map((game, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 + i * 0.1 }}
              >
                <GameCard {...game} />
              </motion.div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
