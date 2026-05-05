"use client";

import React, { useRef, useState } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { Play } from "lucide-react";

interface GameCardProps {
  title: string;
  description: string;
  href: string;
  image: string;
  color: string;
  icon: React.ReactNode;
}

/**
 * Interactive game card with tilt effect and neon glow
 */
export function GameCard({ title, description, href, image: _image, color, icon }: GameCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const mouseXSpring = useSpring(x);
  const mouseYSpring = useSpring(y);

  const rotateX = useTransform(mouseYSpring, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(mouseXSpring, [-0.5, 0.5], ["-10deg", "10deg"]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const xPct = mouseX / width - 0.5;
    const yPct = mouseY / height - 0.5;
    x.set(xPct);
    y.set(yPct);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setIsHovered(false);
  };

  return (
    <Link href={href} className="group outline-none">
      <motion.div
        ref={ref}
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX,
          rotateY,
          transformStyle: "preserve-3d",
        }}
        className={cn(
          "relative h-[380px] w-full rounded-2xl p-6 transition-all duration-500",
          "glass border-white/5 overflow-hidden",
          isHovered && "border-white/20"
        )}
      >
        {/* Background Gradient */}
        <div 
          className="absolute inset-0 opacity-20 group-hover:opacity-30 transition-opacity duration-500"
          style={{ background: `radial-gradient(circle at 50% 0%, ${color}, transparent 70%)` }}
        />

        {/* Content */}
        <div style={{ transform: "translateZ(50px)" }} className="relative h-full flex flex-col">
          <div 
            className="w-12 h-12 rounded-xl mb-6 flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
            style={{ backgroundColor: `${color}20`, color: color }}
          >
            {icon}
          </div>
          
          <h3 className="text-2xl font-bold text-white mb-2 group-hover:text-white transition-colors">
            {title}
          </h3>
          <p className="text-white/60 text-sm leading-relaxed mb-auto">
            {description}
          </p>

          <div className="flex items-center justify-between mt-6 pt-6 border-t border-white/5">
            <span className="text-xs font-bold uppercase tracking-wider text-white/40 group-hover:text-white/70 transition-colors">
              Play Now
            </span>
            <div 
              className="w-10 h-10 rounded-full flex items-center justify-center transition-all duration-500 group-hover:translate-x-1"
              style={{ backgroundColor: `${color}20`, color: color }}
            >
              <Play className="w-4 h-4 fill-current" />
            </div>
          </div>
        </div>

        {/* Shine effect */}
        <motion.div
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background: useTransform(
              [mouseXSpring, mouseYSpring],
              ([mx, my]) => `radial-gradient(circle at ${((mx as number) + 0.5) * 100}% ${((my as number) + 0.5) * 100}%, rgba(255,255,255,0.1) 0%, transparent 80%)`
            ),
          }}
        />
      </motion.div>
    </Link>
  );
}
