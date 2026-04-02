// ============================================
// Chapter 16: Next.js Integration
// File: src/app/api/agents/[agentId]/stream/route.ts
// ============================================
//
// API route for streaming agent responses via SSE.
// POST /api/agents/:agentId/stream
//
// Request body: { message: string }
// Response: Server-Sent Events stream with text chunks
//
// KEY CONCEPT: Streaming over HTTP uses ReadableStream.
// Each text chunk is written to the stream as it arrives from the LLM.

import { NextRequest } from "next/server";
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
      return new Response(JSON.stringify({ error: "Message is required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    let agent;
    try {
      agent = mastra.getAgent(agentId as any);
    } catch {
      return new Response(JSON.stringify({ error: `Agent "${agentId}" not found` }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Create a streaming response using ReadableStream.
    // This is the standard Web Streams API — works in Next.js and all modern runtimes.
    const stream = new ReadableStream({
      async start(controller) {
        try {
          const agentStream = await agent.stream(message);

          // Consume the textStream and write each chunk to the HTTP response
          for await (const chunk of agentStream.textStream) {
            // Encode the text chunk as bytes and send it
            controller.enqueue(new TextEncoder().encode(chunk));
          }

          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    // Return the stream with appropriate headers
    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "Cache-Control": "no-cache",
      },
    });
  } catch (error) {
    console.error("Stream error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Internal error" }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}
