"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * Animated background effects for the Hero section
 */
const STATIC_PARTICLES = [
  { x: "10%", y: "20%", opacity: 0.3, scale: 0.8, duration: 6 },
  { x: "30%", y: "50%", opacity: 0.2, scale: 1.2, duration: 8 },
  { x: "70%", y: "15%", opacity: 0.4, scale: 0.7, duration: 5 },
  { x: "85%", y: "80%", opacity: 0.1, scale: 1.5, duration: 10 },
  { x: "45%", y: "65%", opacity: 0.25, scale: 0.9, duration: 7 },
  { x: "15%", y: "85%", opacity: 0.35, scale: 1.1, duration: 9 },
  { x: "60%", y: "40%", opacity: 0.15, scale: 1.3, duration: 12 },
  { x: "90%", y: "10%", opacity: 0.45, scale: 0.6, duration: 4 },
];

export function BackgroundEffect() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10">
      {/* Mesh Gradient */}
      <div className="absolute inset-0 bg-[#0a0c10]" />
      <div 
        className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full opacity-[0.15] blur-[120px]"
        style={{ backgroundColor: "#4ade80" }}
      />
      <div 
        className="absolute bottom-[10%] right-[-5%] w-[50%] h-[50%] rounded-full opacity-[0.1] blur-[120px]"
        style={{ backgroundColor: "#a855f7" }}
      />
      <div 
        className="absolute top-[20%] right-[10%] right-[10%] w-[30%] h-[30%] rounded-full opacity-[0.1] blur-[100px]"
        style={{ backgroundColor: "#06b6d4" }}
      />

      {/* Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{ 
          backgroundImage: `linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)`,
          backgroundSize: "60px 60px"
        }}
      />

      {/* Animated Particles */}
      {STATIC_PARTICLES.map((p, i) => (
        <motion.div
          key={i}
          initial={{ 
            x: p.x, 
            y: p.y,
            opacity: p.opacity,
            scale: p.scale
          }}
          animate={{ 
            y: [null, "-20px", "20px", "0px"],
            opacity: [null, 0.8, 0.4, 0.6]
          }}
          transition={{ 
            duration: p.duration, 
            repeat: Infinity,
            ease: "linear" 
          }}
          className="absolute w-1 h-1 bg-white rounded-full"
        />
      ))}
    </div>
  );
}
