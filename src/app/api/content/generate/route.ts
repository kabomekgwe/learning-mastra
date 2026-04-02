// ============================================
// Chapter 20: The Content Creation Engine
// File: src/app/api/content/generate/route.ts
// ============================================
//
// API route for content generation using the content factory workflow.
// Runs the workflow and returns the generated content.

import { NextRequest, NextResponse } from "next/server";
import { mastra } from "@/lib/mastra";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { platform, topic } = body;

    if (!platform || !topic) {
      return NextResponse.json(
        { error: "Platform and topic are required" },
        { status: 400 }
      );
    }

    // Use the content factory workflow from Chapter 15
    // It runs: Research → Brief → Draft → Quality Gate (iterative)
    const workflow = mastra.getWorkflow("content-factory");
    const run = await workflow.createRun();
    const result = await run.start({
      inputData: { platform, topic },
    });

    if (result.status === "success") {
      return NextResponse.json({
        status: "success",
        content: result.result,
      });
    } else {
      return NextResponse.json(
        { status: result.status, error: "Content generation failed" },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Content generation error:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Internal error" },
      { status: 500 }
    );
  }
}
