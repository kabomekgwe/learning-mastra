// ============================================
// Chapter 43: Hybrid Search Demo
// File: src/scripts/demo-hybrid-search.ts
// ============================================
//
// Demonstrates hybrid search combining keyword matching and vector
// similarity with Reciprocal Rank Fusion to merge results.
//
// Usage: npx tsx src/scripts/demo-hybrid-search.ts

import { PgVector } from "@mastra/pg";
import {
  keywordSearch,
  vectorSearch,
  hybridSearch,
  type SearchResult,
} from "../mastra/rag/hybrid-search.js";

function createVectorStore(): PgVector {
  const connectionString =
    process.env.POSTGRES_URL ??
    "postgresql://postgres:postgres@localhost:5432/mastra";
  return new PgVector({ connectionString });
}

function logResults(label: string, results: SearchResult[]) {
  console.log(`\n  ${label} (${results.length} results):`);
  if (results.length === 0) {
    console.log("    (no results)");
    return;
  }
  for (const r of results) {
    const preview = r.text.slice(0, 80).replace(/\n/g, " ");
    console.log(
      `    [${r.source}] score=${r.score.toFixed(4)}  "${preview}..."`
    );
  }
}

function logUniqueFinds(
  hybridResults: SearchResult[],
  kwResults: SearchResult[],
  vecResults: SearchResult[]
) {
  const kwTexts = new Set(kwResults.map((r) => r.text));
  const vecTexts = new Set(vecResults.map((r) => r.text));
  const hybridTexts = hybridResults.map((r) => r.text);

  const missedByKeyword = hybridTexts.filter((t) => !kwTexts.has(t));
  const missedByVector = hybridTexts.filter((t) => !vecTexts.has(t));

  if (missedByKeyword.length > 0) {
    console.log(
      `\n  Hybrid found ${missedByKeyword.length} result(s) keyword-only missed`
    );
  }
  if (missedByVector.length > 0) {
    console.log(
      `\n  Hybrid found ${missedByVector.length} result(s) vector-only missed`
    );
  }
  if (missedByKeyword.length === 0 && missedByVector.length === 0) {
    console.log("\n  Both approaches found similar results for this query");
  }
}

async function runSearchComparison(
  label: string,
  query: string,
  vectorStore: PgVector,
  indexName: string
) {
  console.log(`\n${"─".repeat(50)}`);
  console.log(`  Query: "${query}"`);
  console.log(`  (${label})`);
  console.log(`${"─".repeat(50)}`);

  const topK = 5;

  const kwResults = await keywordSearch(query, vectorStore, indexName, topK);
  logResults("Keyword Search", kwResults);

  const vecResults = await vectorSearch(query, vectorStore, indexName, topK);
  logResults("Vector Search", vecResults);

  const hybridResults = await hybridSearch(query, {
    vectorStore,
    indexName,
    topK,
  });
  logResults("Hybrid Search (RRF)", hybridResults);

  logUniqueFinds(hybridResults, kwResults, vecResults);
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 43: Hybrid Search Demo");
  console.log("═══════════════════════════════════════════\n");

  const vectorStore = createVectorStore();
  const indexName = "brand-knowledge";

  // Query 1: Semantic / natural language query
  await runSearchComparison(
    "Semantic query - vector search should shine",
    "brand voice guidelines for social media content",
    vectorStore,
    indexName
  );

  // Query 2: Keyword-heavy / specific terms
  await runSearchComparison(
    "Keyword-heavy query - keyword search should shine",
    "hashtag strategy Instagram engagement",
    vectorStore,
    indexName
  );

  console.log("\n═══════════════════════════════════════════");
  console.log("  Hybrid Search Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
