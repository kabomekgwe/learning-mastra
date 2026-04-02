// ============================================
// Chapter 41: Semantic Caching Demo
// File: src/scripts/demo-semantic-cache.ts
// ============================================
//
// Demonstrates semantic caching in action:
// - Identical queries hit cache (fast)
// - Rephrased queries hit cache (semantic similarity)
// - Different queries miss cache (new LLM call)
//
// Usage: npx tsx src/scripts/demo-semantic-cache.ts

import { mastra } from "../mastra/index.js";
import { Agent } from "@mastra/core/agent";
import { SemanticCache } from "../mastra/cache/semantic-cache.js";
import { createCachedGenerateTool } from "../mastra/tools/cached-generate.js";

interface QueryResult {
  label: string;
  query: string;
  cached: boolean;
  latencyMs: number;
  similarity?: number;
  responsePreview: string;
}

/**
 * Helper that runs a query through the semantic cache + agent fallback.
 * Mirrors the logic in createCachedGenerateTool but callable from scripts.
 */
async function cachedGenerate(
  query: string,
  agent: Agent,
  cache: SemanticCache
) {
  const start = Date.now();
  const hit = await cache.get(query);

  if (hit) {
    return {
      response: hit.response,
      cached: true,
      latencyMs: Date.now() - start,
      similarity: hit.similarity,
    };
  }

  const result = await agent.generate(query);
  await cache.set(query, result.text);

  return {
    response: result.text,
    cached: false,
    latencyMs: Date.now() - start,
  };
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 41: Semantic Caching Demo");
  console.log("═══════════════════════════════════════════\n");

  // ─── Setup ───
  const cache = new SemanticCache();
  const askAgent = await mastra.getAgent("ask-agent");

  // Show that createCachedGenerateTool exists (used by agents, not scripts)
  const _cachedTool = createCachedGenerateTool(askAgent, cache);
  console.log(`  Tool created: ${_cachedTool.id}`);
  console.log(`  Description: ${_cachedTool.description}\n`);

  console.log("  Clearing cache...\n");
  await cache.clear();

  const results: QueryResult[] = [];

  // ─── 1. Identical Queries (3x) ───
  console.log("━━━ 1. Identical Query (3 times) ━━━\n");

  const identicalQuery =
    "What are the best times to post on Instagram for maximum engagement?";

  for (let i = 1; i <= 3; i++) {
    console.log(`  Attempt ${i}/3: "${identicalQuery.slice(0, 60)}..."`);

    const output = await cachedGenerate(identicalQuery, askAgent, cache);

    const status = output.cached ? "CACHE HIT" : "CACHE MISS";
    const simStr = output.similarity
      ? ` | Similarity: ${output.similarity.toFixed(4)}`
      : "";

    console.log(`    ${output.cached ? "+" : "-"} ${status} | ${output.latencyMs}ms${simStr}`);
    console.log(`    "${output.response.slice(0, 80)}..."\n`);

    results.push({
      label: `Identical #${i}`,
      query: identicalQuery.slice(0, 50) + "...",
      cached: output.cached,
      latencyMs: output.latencyMs,
      similarity: output.similarity,
      responsePreview: output.response.slice(0, 40) + "...",
    });
  }

  // ─── 2. Rephrased Query ───
  console.log("━━━ 2. Rephrased Query (semantic match) ━━━\n");

  const rephrasedQuery =
    "When should I post on Instagram to get the most likes and comments?";

  console.log(`  Query: "${rephrasedQuery}"`);

  const rephrased = await cachedGenerate(rephrasedQuery, askAgent, cache);

  const repStatus = rephrased.cached ? "CACHE HIT" : "CACHE MISS";
  const repSim = rephrased.similarity
    ? ` | Similarity: ${rephrased.similarity.toFixed(4)}`
    : "";

  console.log(`    ${rephrased.cached ? "+" : "-"} ${repStatus} | ${rephrased.latencyMs}ms${repSim}`);
  console.log(`    "${rephrased.response.slice(0, 80)}..."\n`);

  results.push({
    label: "Rephrased",
    query: rephrasedQuery.slice(0, 50) + "...",
    cached: rephrased.cached,
    latencyMs: rephrased.latencyMs,
    similarity: rephrased.similarity,
    responsePreview: rephrased.response.slice(0, 40) + "...",
  });

  // ─── 3. Different Query ───
  console.log("━━━ 3. Different Query (should miss cache) ━━━\n");

  const differentQuery = "How do I use hashtags on TikTok?";

  console.log(`  Query: "${differentQuery}"`);

  const different = await cachedGenerate(differentQuery, askAgent, cache);

  const diffStatus = different.cached ? "CACHE HIT" : "CACHE MISS";
  const diffSim = different.similarity
    ? ` | Similarity: ${different.similarity.toFixed(4)}`
    : "";

  console.log(`    ${different.cached ? "-" : "-"} ${diffStatus} | ${different.latencyMs}ms${diffSim}`);
  console.log(`    "${different.response.slice(0, 80)}..."\n`);

  results.push({
    label: "Different",
    query: differentQuery,
    cached: different.cached,
    latencyMs: different.latencyMs,
    similarity: different.similarity,
    responsePreview: different.response.slice(0, 40) + "...",
  });

  // ─── Summary Table ───
  console.log("═══════════════════════════════════════════");
  console.log("  Summary");
  console.log("═══════════════════════════════════════════\n");

  console.log(
    "  " +
      "Label".padEnd(16) +
      "Cached".padEnd(10) +
      "Latency".padEnd(12) +
      "Similarity"
  );
  console.log("  " + "-".repeat(48));

  for (const r of results) {
    const sim = r.similarity ? r.similarity.toFixed(4) : "N/A";
    console.log(
      "  " +
        r.label.padEnd(16) +
        (r.cached ? "Yes" : "No").padEnd(10) +
        `${r.latencyMs}ms`.padEnd(12) +
        sim
    );
  }

  console.log("\n  Key takeaways:");
  console.log("    - Identical queries return instantly from cache");
  console.log("    - Rephrased queries hit cache via semantic similarity");
  console.log("    - Unrelated queries miss cache and call the LLM");
  console.log("    - Cache reduces both cost (fewer LLM calls) and latency\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
