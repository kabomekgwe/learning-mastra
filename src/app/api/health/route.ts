// ============================================
// Chapter 28: Production Hardening
// File: src/app/api/health/route.ts
// ============================================
//
// Health check endpoint — reports status of all dependencies.
// GET /api/health

import { NextResponse } from "next/server";

export async function GET() {
  const checks: Record<string, { status: string; latency?: number }> = {};

  // Check database
  try {
    const start = Date.now();
    // In production: await db.execute(sql`SELECT 1`)
    checks.database = { status: "ok", latency: Date.now() - start };
  } catch {
    checks.database = { status: "error" };
  }

  // Check LLM provider
  checks.llmProvider = {
    status: process.env.OLLAMA_API_KEY ? "configured" : "missing-key",
  };

  // Check embedding provider
  checks.embeddingProvider = {
    status: process.env.OPENAI_API_KEY ? "configured" : "missing-key",
  };

  const allHealthy = Object.values(checks).every(
    (c) => c.status === "ok" || c.status === "configured"
  );

  return NextResponse.json(
    {
      status: allHealthy ? "healthy" : "degraded",
      timestamp: new Date().toISOString(),
      checks,
    },
    { status: allHealthy ? 200 : 503 }
  );
}
