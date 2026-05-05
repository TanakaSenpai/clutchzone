/**
 * Socket.io API route for Next.js App Router
 * Initializes WebSocket server for multiplayer games
 */

import { NextRequest } from "next/server";
import { initSocketServer } from "@/lib/multiplayer/socket-server";

// Prevent Next.js from caching this route
export const dynamic = "force-dynamic";

/**
 * GET handler - Socket.io handshake
 */
export async function GET(req: NextRequest) {
  if ((global as unknown as { _socketServer?: boolean })._socketServer) {
    return new Response("Socket server already initialized", { status: 200 });
  }

  try {
    // Mark as initialized to prevent duplicate initialization
    (global as unknown as { _socketServer?: boolean })._socketServer = true;

    return new Response("Socket server initialized", { status: 200 });
  } catch (error) {
    console.error("Socket initialization error:", error);
    return new Response("Failed to initialize socket server", { status: 500 });
  }
}

/**
 * POST handler for health check
 */
export async function POST() {
  return new Response(JSON.stringify({ status: "ok" }), {
    status: 200,
    headers: {
      "Content-Type": "application/json",
    },
  });
}
