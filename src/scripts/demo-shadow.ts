// ============================================
// Chapter 99: Shadow Deployment Demo
// File: src/scripts/demo-shadow.ts
// ============================================
//
// Demonstrates shadow deployment: fork requests to production
// and shadow agents, score both, and generate a promotion report.
//
// Usage: npx tsx src/scripts/demo-shadow.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import {
  ShadowDeployment,
  type ShadowResult,
} from "../mastra/orchestration/shadow-deployment.js";

/** Simple heuristic scorer: rewards length, structure, and keywords. */
async function heuristicScorer(response: string): Promise<number> {
  let score = 0;

  // Length (longer = more detailed, up to a point)
  const wordCount = response.split(/\s+/).length;
  if (wordCount > 20) score += 0.2;
  if (wordCount > 50) score += 0.1;
  if (wordCount > 100) score += 0.1;

  // Structure (bullet points, numbered lists)
  if (/[-*]\s/.test(response)) score += 0.15;
  if (/\d+[.)]\s/.test(response)) score += 0.1;

  // Domain keywords
  const keywords = ["engagement", "audience", "brand", "content", "strategy", "growth"];
  const found = keywords.filter((k) => response.toLowerCase().includes(k));
  score += Math.min(0.35, found.length * 0.07);

  return Math.min(1, Math.max(0, score));
}

function printResult(idx: number, result: ShadowResult): void {
  console.log(`   Request ${idx + 1}: "${result.input.slice(0, 50)}..."`);
  console.log(`     Production: ${result.productionOutput.slice(0, 60)}...`);
  console.log(`     Shadow:     ${result.shadowOutput.slice(0, 60)}...`);
  console.log(
    `     Scores: prod=${result.productionScore?.toFixed(2)} shadow=${result.shadowScore?.toFixed(2)}` +
      ` | Latency: prod=${result.productionDurationMs}ms shadow=${result.shadowDurationMs}ms`,
  );
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 99: Shadow Deployment Demo");
  console.log("  A/B Agent Comparison Before Promotion");
  console.log("═══════════════════════════════════════════\n");

  // ── 1. Create production & shadow agents ──────────────────

  console.log("1. Creating production (quality) and shadow (fast) agents...\n");

  const productionAgent = new Agent({
    id: "prod-advisor",
    name: "Production Advisor",
    instructions:
      "You are an expert social media strategist. Give detailed, actionable advice with specific examples. Be thorough.",
    model: getModel("quality"),
  });

  const shadowAgent = new Agent({
    id: "shadow-advisor",
    name: "Shadow Advisor",
    instructions:
      "You are a social media strategist. Give concise, actionable advice. Be direct and specific.",
    model: getModel("fast"),
  });

  const shadow = new ShadowDeployment(productionAgent, shadowAgent);

  // ── 2. Fork requests ──────────────────────────────────────

  const prompts = [
    "How should a new DTC skincare brand approach Instagram Reels for growth?",
    "What are the best practices for B2B LinkedIn content in 2026?",
    "How do you build a content calendar for a seasonal fashion brand?",
    "What engagement tactics work best for growing a Twitter/X audience from 0 to 10K?",
    "How should brands approach TikTok creator partnerships?",
  ];

  console.log(`2. Forking ${prompts.length} requests to both agents...\n`);

  for (const prompt of prompts) {
    console.log(`   Processing: "${prompt.slice(0, 55)}..."`);
    await shadow.forkAndScore(prompt, heuristicScorer);
  }

  // ── 3. Show results ───────────────────────────────────────

  console.log("\n3. Fork results:\n");

  const results = shadow.getResults();
  for (let i = 0; i < results.length; i++) {
    printResult(i, results[i]);
    console.log();
  }

  // ── 4. Generate report ────────────────────────────────────

  console.log("4. Shadow deployment report:\n");

  const report = shadow.generateReport();

  console.log(`   Total requests:       ${report.totalRequests}`);
  console.log(`   Avg production score: ${report.avgProductionScore}`);
  console.log(`   Avg shadow score:     ${report.avgShadowScore}`);
  console.log(`   Shadow win rate:      ${report.shadowWinRate}%`);
  console.log(`   Latency delta:        ${report.latencyDelta}ms (shadow - prod)`);
  console.log(`   Recommendation:       ${report.recommendation.toUpperCase()}`);

  console.log("\nDone.");
}

main().catch(console.error);
