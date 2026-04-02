// ============================================
// Chapter 94: Multi-Index RAG Router Demo
// File: src/scripts/demo-multi-index.ts
// ============================================
//
// Demonstrates routing queries to different knowledge indexes
// based on content classification by an LLM agent.
//
// Usage: npx tsx src/scripts/demo-multi-index.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  MultiIndexRouter,
  type IndexDefinition,
} from "../mastra/rag/multi-index-router.js";

/** Create a simulated index with hardcoded results. */
function createSimulatedIndex(
  name: string,
  description: string,
  tags: string[],
  data: Array<{ text: string; score: number }>
): IndexDefinition {
  return {
    name,
    description,
    tags,
    searchFn: async () => data,
  };
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 94: Multi-Index RAG Router Demo");
  console.log("  Routing Queries to Knowledge Bases");
  console.log("═══════════════════════════════════════════\n");

  const router = new MultiIndexRouter();

  // ── Register simulated indexes ───────────────────────────

  router.registerIndex(
    createSimulatedIndex(
      "brand-guidelines",
      "FitLife brand voice, values, visual identity, dos and donts",
      ["brand", "voice", "identity", "guidelines"],
      [
        { text: "FitLife brand voice: energetic, inclusive, science-backed. Use active voice.", score: 0.95 },
        { text: "Brand values: accessibility, community, evidence-based wellness.", score: 0.88 },
        { text: "Tone dos: encouraging, educational. Donts: condescending, overly technical.", score: 0.82 },
      ]
    )
  );

  router.registerIndex(
    createSimulatedIndex(
      "competitor-intel",
      "Competitor strategies, campaigns, market positioning, and weaknesses",
      ["competitor", "strategy", "market", "positioning"],
      [
        { text: "PeakFit targets elite athletes. 4.2% IG engagement. Weakness: alienates casual fitness users.", score: 0.91 },
        { text: "ZenWell dominates yoga/meditation TikTok with 2M followers. Gap: no strength training content.", score: 0.87 },
        { text: "Market opportunity: no brand combines fitness + mental wellness for everyday people.", score: 0.85 },
      ]
    )
  );

  router.registerIndex(
    createSimulatedIndex(
      "industry-trends",
      "Fitness industry trends, market reports, emerging topics",
      ["trends", "industry", "market", "emerging"],
      [
        { text: "2026 trend: AI-personalized workout plans gaining mainstream adoption.", score: 0.93 },
        { text: "Short-form video (Reels, TikTok) remains dominant for fitness content discovery.", score: 0.89 },
        { text: "Wearable integration becoming standard — users expect data-driven content.", score: 0.84 },
      ]
    )
  );

  router.registerIndex(
    createSimulatedIndex(
      "content-archive",
      "Past published social media posts, campaigns, and performance data",
      ["content", "posts", "campaigns", "performance", "archive"],
      [
        { text: "Q4 2025 'Move Your Way' campaign: 12% engagement rate, 3x above industry average.", score: 0.94 },
        { text: "Top format: carousel posts with workout tips (15% engagement), Reels (10%).", score: 0.90 },
        { text: "Worst: product-only posts without educational value (2% engagement).", score: 0.86 },
      ]
    )
  );

  console.log(`  Registered ${router.getIndexes().length} indexes:`);
  for (const idx of router.getIndexes()) {
    console.log(`    - ${idx.name}: ${idx.description.slice(0, 60)}`);
  }
  console.log();

  // ── Route queries ────────────────────────────────────────

  const routerAgent = mastra.getAgent("ask-agent" as any) as unknown as Agent;

  const queries = [
    {
      query: "How should we position against competitors in our next campaign?",
      expected: "competitor-intel + brand-guidelines",
    },
    {
      query: "What worked well in our last Instagram campaign?",
      expected: "content-archive",
    },
    {
      query: "What's trending in fitness social media right now?",
      expected: "industry-trends",
    },
  ];

  for (const { query, expected } of queries) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`  Query: "${query}"`);
    console.log(`  Expected indexes: ${expected}\n`);

    const result = await router.search(query, routerAgent);

    console.log("  Routing decision:");
    console.log(`    Selected: ${result.routing.selectedIndexes.join(", ")}`);
    console.log(`    Reasoning: ${result.routing.reasoning}`);
    console.log(
      `    Confidence: ${(result.routing.confidence * 100).toFixed(0)}%`
    );

    console.log(`\n  Results (${result.totalResults} total):`);
    for (const r of result.results.slice(0, 4)) {
      console.log(`    [${r.indexName}] (${r.score.toFixed(2)}) ${r.text.slice(0, 80)}...`);
    }
    console.log();
  }

  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
