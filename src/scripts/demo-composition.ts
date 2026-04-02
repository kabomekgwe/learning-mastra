// ============================================
// Chapter 92: Agent Composition Demo
// File: src/scripts/demo-composition.ts
// ============================================
//
// Demonstrates composing agents with pipe, parallel, conditional,
// and fallback patterns.
//
// Usage: npx tsx src/scripts/demo-composition.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  pipe,
  parallel,
  conditional,
  fallback,
  type ComposedResult,
} from "../mastra/orchestration/agent-composer.js";

function printResult(label: string, result: ComposedResult): void {
  console.log(`\n  Steps:`);
  for (const step of result.steps) {
    console.log(
      `    [${step.type}] ${step.agentId} (${step.durationMs}ms)`
    );
    console.log(
      `    Output: ${step.output.slice(0, 120)}${step.output.length > 120 ? "..." : ""}`
    );
  }
  console.log(`\n  Total duration: ${result.totalDurationMs}ms`);
  console.log(
    `  Final output: ${result.finalOutput.slice(0, 200)}${result.finalOutput.length > 200 ? "..." : ""}\n`
  );
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 92: Agent Composition Demo");
  console.log("  Building Complex from Simple");
  console.log("═══════════════════════════════════════════\n");

  // Get agents from mastra
  const askAgent = mastra.getAgent("ask-agent" as any) as unknown as Agent;
  const copywriter = mastra.getAgent(
    "copywriter-agent" as any
  ) as unknown as Agent;
  const analyzer = mastra.getAgent(
    "engagement-analyzer" as any
  ) as unknown as Agent;

  // ── 1. Pipe: research then write ─────────────────────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  1. Pipe: research-agent -> copywriter-agent");

  const piped = pipe(askAgent, copywriter);
  const pipeResult = await piped(
    "Research trending fitness topics for Instagram, then write a caption about the top trend"
  );
  printResult("Pipe", pipeResult);

  // ── 2. Parallel: write + analyze simultaneously ──────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  2. Parallel: copywriter + engagement-analyzer");

  const merged = parallel(
    [copywriter, analyzer],
    (results) =>
      `CAPTION:\n${results[0]}\n\nENGAGEMENT ANALYSIS:\n${results[1]}`
  );
  const parallelResult = await merged(
    "Create content about AI-powered home workouts for Instagram"
  );
  printResult("Parallel", parallelResult);

  // ── 3. Conditional: route by query type ──────────────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  3. Conditional: route analytics vs content queries");

  const agentMap = new Map<string, Agent>();
  agentMap.set("engagement-analyzer", analyzer);
  agentMap.set("copywriter-agent", copywriter);

  const routed = conditional((input: string) => {
    const lower = input.toLowerCase();
    if (
      lower.includes("analytics") ||
      lower.includes("metrics") ||
      lower.includes("performance")
    ) {
      return "engagement-analyzer";
    }
    return "copywriter-agent";
  }, agentMap);

  const queries = [
    "What are the engagement metrics for our last Instagram campaign?",
    "Write a TikTok caption about morning routines",
  ];

  for (const query of queries) {
    console.log(`\n  Query: "${query.slice(0, 60)}..."`);
    const result = await routed(query);
    printResult("Conditional", result);
  }

  // ── 4. Fallback: try quality agent, fall back to fast ────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  4. Fallback: copywriter -> ask-agent");

  const withFallback = fallback(copywriter, askAgent);
  const fallbackResult = await withFallback(
    "Write a punchy LinkedIn post about remote work productivity tips"
  );
  printResult("Fallback", fallbackResult);

  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
