"use client";

import { motion } from "framer-motion";
import { Trophy, ArrowLeft, Search, Filter } from "lucide-react";
import Link from "next/link";
import { BackgroundEffect } from "@/components/BackgroundEffect";

const leaderboardData = [
  { rank: 1, name: "Flash_Sakif", time: "142ms", date: "2m ago", avatar: "⚡" },
  { rank: 2, name: "ReflexGod", time: "155ms", date: "1h ago", avatar: "🔥" },
  { rank: 3, name: "NeonStriker", time: "168ms", date: "3h ago", avatar: "☄️" },
  { rank: 4, name: "ShadowStep", time: "172ms", date: "5h ago", avatar: "👤" },
  { rank: 5, name: "TurboDev", time: "185ms", date: "Yesterday", avatar: "🤖" },
  { rank: 6, name: "ZeroLatency", time: "192ms", date: "Yesterday", avatar: "🌀" },
  { rank: 7, name: "QuickDraw", time: "198ms", date: "2 days ago", avatar: "🎯" },
];

export default function Leaderboard() {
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

        <div className="flex flex-col md:flex-row items-center justify-between gap-8 mb-12">
          <div>
            <h1 className="text-5xl font-black text-white mb-2 tracking-tight">LEADERBOARD</h1>
            <p className="text-white/40">The fastest legends of ClutchZone. Global rankings.</p>
          </div>
          
          <div className="flex items-center gap-4 w-full md:w-auto">
            <div className="relative flex-1 md:w-64">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input 
                type="text" 
                placeholder="Search players..."
                className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-neon-purple/50"
              />
            </div>
            <button className="glass p-3 rounded-xl border-white/5 text-white/50 hover:text-white">
              <Filter className="w-5 h-5" />
            </button>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-3xl border-white/5 overflow-hidden"
        >
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/5 bg-white/[0.02]">
                  <th className="px-8 py-6 text-xs font-bold text-white/30 uppercase tracking-widest">Rank</th>
                  <th className="px-8 py-6 text-xs font-bold text-white/30 uppercase tracking-widest">Player</th>
                  <th className="px-8 py-6 text-xs font-bold text-white/30 uppercase tracking-widest text-right">Time</th>
                  <th className="px-8 py-6 text-xs font-bold text-white/30 uppercase tracking-widest text-right">Achieved</th>
                </tr>
              </thead>
              <tbody>
                {leaderboardData.map((player, i) => (
                  <motion.tr 
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="group hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        {player.rank === 1 && <Trophy className="w-5 h-5 text-yellow-400" />}
                        {player.rank === 2 && <Trophy className="w-5 h-5 text-slate-300" />}
                        {player.rank === 3 && <Trophy className="w-5 h-5 text-amber-600" />}
                        {player.rank > 3 && <span className="w-5 text-center font-bold text-white/20">{player.rank}</span>}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-xl">
                          {player.avatar}
                        </div>
                        <span className="font-bold text-white group-hover:text-neon-cyan transition-colors">
                          {player.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <span className="font-mono font-bold text-neon-green">
                        {player.time}
                      </span>
                    </td>
                    <td className="px-8 py-6 text-right text-white/30 text-sm">
                      {player.date}
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>

        <div className="mt-12 p-8 glass rounded-3xl border-white/5 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 rounded-2xl bg-neon-purple/20 border border-neon-purple/20 flex items-center justify-center text-2xl">
              🎯
            </div>
            <div>
              <div className="text-xs font-bold text-white/30 uppercase tracking-widest mb-1">Your Ranking</div>
              <div className="text-2xl font-bold text-white">#1,452 <span className="text-sm font-normal text-white/40">of 12,400</span></div>
            </div>
          </div>
          <Link href="/play">
            <button className="w-full md:w-auto px-8 py-4 bg-neon-purple text-white font-bold rounded-xl shadow-[0_0_20px_rgba(168,85,247,0.3)] hover:scale-105 transition-transform">
              IMPROVE SCORE
            </button>
          </Link>
        </div>
      </div>
    </div>
  );
}
