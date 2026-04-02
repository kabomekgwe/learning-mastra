// ============================================
// Chapter 93: Agentic RAG Demo
// File: src/scripts/demo-agentic-rag.ts
// ============================================
//
// Demonstrates agent-controlled retrieval: the agent decides
// when to search, what to search for, and evaluates results.
//
// Usage: npx tsx src/scripts/demo-agentic-rag.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import { agenticRAG, type RAGConfig } from "../mastra/rag/agentic-rag.js";

/** Simulated brand knowledge search function. */
async function simulatedSearch(query: string): Promise<string[]> {
  const knowledgeBase: Record<string, string[]> = {
    brand: [
      "FitLife brand voice: energetic, inclusive, science-backed. Avoid jargon. Use active voice and short sentences.",
      "FitLife brand values: accessibility, community, evidence-based wellness. Target audience: 25-40 health-conscious millennials.",
      "FitLife visual identity: bold colors (electric blue #2563EB, coral #F97316), clean typography, real photography over stock images.",
    ],
    competitor: [
      "Competitor PeakFit focuses on elite athletes with aggressive marketing. Their Instagram engagement rate is 4.2%.",
      "Competitor ZenWell targets meditation/yoga niche. Strong TikTok presence with 2M followers.",
      "Market gap: no major brand combines fitness + mental wellness for everyday people — FitLife's opportunity.",
    ],
    campaign: [
      "Q4 2025 Instagram campaign 'Move Your Way' achieved 12% engagement rate, 3x above industry average.",
      "Top performing content: carousel posts with workout tips (15% engagement), followed by Reels (10%).",
      "Worst performing: product-only posts without educational value (2% engagement).",
    ],
  };

  const lower = query.toLowerCase();
  const results: string[] = [];

  for (const [key, chunks] of Object.entries(knowledgeBase)) {
    if (lower.includes(key) || chunks.some((c) => c.toLowerCase().includes(lower.split(" ")[0]))) {
      results.push(...chunks);
    }
  }

  // Fallback: return some brand chunks if nothing matched
  if (results.length === 0) {
    results.push(...knowledgeBase.brand.slice(0, 2));
  }

  return results;
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 93: Agentic RAG Demo");
  console.log("  Agent-Controlled Retrieval");
  console.log("═══════════════════════════════════════════\n");

  const decisionAgent = mastra.getAgent(
    "ask-agent" as any
  ) as unknown as Agent;
  const responseAgent = mastra.getAgent(
    "copywriter-agent" as any
  ) as unknown as Agent;

  const config: RAGConfig = {
    decisionAgent,
    responseAgent,
    searchFn: simulatedSearch,
    maxIterations: 2,
  };

  const queries = [
    {
      query: "What is 2 + 2?",
      label: "Simple math (should NOT trigger retrieval)",
    },
    {
      query: "What are FitLife's brand guidelines for social media content?",
      label: "Brand knowledge (SHOULD trigger retrieval)",
    },
    {
      query: "Compare our brand voice to competitor strategies and suggest positioning",
      label: "Complex analysis (should trigger retrieval with refinement)",
    },
  ];

  for (const { query, label } of queries) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`  ${label}`);
    console.log(`  Query: "${query}"\n`);

    const result = await agenticRAG(query, config);

    console.log(`  Used retrieval: ${result.usedRetrieval}`);
    console.log(`  Iterations: ${result.iterationCount}`);

    console.log("  Decisions:");
    for (const decision of result.retrievalDecisions) {
      console.log(`    - Should retrieve: ${decision.shouldRetrieve}`);
      console.log(`      Reasoning: ${decision.reasoning}`);
      if (decision.suggestedQuery) {
        console.log(`      Query: "${decision.suggestedQuery}"`);
      }
    }

    if (result.retrievedChunks.length > 0) {
      console.log(`  Retrieved chunks: ${result.retrievedChunks.length}`);
      for (const chunk of result.retrievedChunks.slice(0, 3)) {
        console.log(`    - ${chunk.slice(0, 100)}...`);
      }
    }

    console.log(
      `\n  Response: ${result.finalResponse.slice(0, 250)}${result.finalResponse.length > 250 ? "..." : ""}\n`
    );
  }

  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
