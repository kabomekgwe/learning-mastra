// ============================================
// Chapter 16: Next.js Integration
// File: src/app/api/agents/[agentId]/generate/route.ts
// ============================================
//
// API route for agent generation (non-streaming).
// POST /api/agents/:agentId/generate
//
// Request body: { message: string }
// Response: { text: string, usage: {...} }
//
// This is a Next.js Route Handler — it runs on the server only.
// The Mastra instance is imported from the server-side singleton.

import { NextRequest, NextResponse } from "next/server";
import { mastra } from "@/lib/mastra";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ agentId: string }> }
) {
  try {
    const { agentId } = await params;
    const body = await request.json();
    const { message } = body;

    if (!message || typeof message !== "string") {
      return NextResponse.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // Get the agent from the Mastra registry.
    // This uses the same agents registered in src/mastra/index.ts
    let agent;
    try {
      agent = mastra.getAgent(agentId as any);
    } catch {
      return NextResponse.json(
        { error: `Agent "${agentId}" not found` },
        { status: 404 }
      );
    }

    // Generate a response using the agent
    const response = await agent.generate(message);

    return NextResponse.json({
      text: response.text,
      usage: response.usage ?? null,
    });
  } catch (error) {
    console.error("Generate error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
