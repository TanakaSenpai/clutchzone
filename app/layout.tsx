import type { Metadata } from "next";
import { Outfit } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "ClutchZone | Test Your Reflexes",
  description: "The ultimate competitive micro-game arena for quick reflexes and instant play.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${outfit.variable} font-sans antialiased bg-[#0a0c10] text-white`}>
        <nav className="fixed top-0 left-0 right-0 z-50 px-6 py-4">
          <div className="max-w-7xl mx-auto flex items-center justify-between glass px-6 py-3 rounded-2xl border-white/5">
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-[#4ade80] glow-green flex items-center justify-center font-bold text-black transition-transform group-hover:scale-110">
                C
              </div>
              <span className="text-xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white to-white/60">
                Clutch<span className="text-[#4ade80]">Zone</span>
              </span>
            </Link>
            
            <div className="flex items-center gap-8">
              <Link href="/play" className="text-sm font-medium text-white/70 hover:text-[#4ade80] transition-colors">
                Play
              </Link>
              <Link href="/leaderboard" className="text-sm font-medium text-white/70 hover:text-[#4ade80] transition-colors">
                Leaderboard
              </Link>
              <Link href="/play" className="px-5 py-2 rounded-xl bg-[#4ade80]/10 text-[#4ade80] text-sm font-bold border border-[#4ade80]/20 hover:bg-[#4ade80] hover:text-black transition-all duration-300">
                Join Arena
              </Link>
            </div>
          </div>
        </nav>
        <main className="min-h-screen pt-24">
          {children}
        </main>
      </body>
    </html>
  );
}
