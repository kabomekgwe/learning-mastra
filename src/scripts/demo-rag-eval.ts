// ============================================
// Chapter 95: RAG Evaluation Demo
// File: src/scripts/demo-rag-eval.ts
// ============================================
//
// Demonstrates evaluating RAG quality: context relevance,
// faithfulness, and answer coverage.
//
// Usage: npx tsx src/scripts/demo-rag-eval.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import {
  evaluateRAG,
  type RAGEvalInput,
  type RAGEvalResult,
} from "../mastra/evals/rag-scorers.js";

function printEvalResult(label: string, result: RAGEvalResult): void {
  console.log(`\n  Scores:`);
  for (const [key, detail] of Object.entries(result.details)) {
    console.log(`    ${key}: ${detail}`);
  }

  const grade =
    result.overall >= 0.8
      ? "EXCELLENT"
      : result.overall >= 0.6
        ? "GOOD"
        : result.overall >= 0.4
          ? "FAIR"
          : "POOR";
  console.log(`\n  Grade: ${grade}\n`);
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 95: RAG Evaluation Demo");
  console.log("  Measuring Retrieval Quality");
  console.log("═══════════════════════════════════════════\n");

  const evalAgent = mastra.getAgent("ask-agent" as any) as unknown as Agent;

  // ── 1. Good RAG: relevant chunks, faithful answer ────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Test 1: Good RAG Output");

  const goodRAG: RAGEvalInput = {
    query: "What is FitLife's brand voice?",
    retrievedChunks: [
      "FitLife brand voice: energetic, inclusive, science-backed. Use active voice and short sentences.",
      "Brand values: accessibility, community, evidence-based wellness. Target audience: 25-40 health-conscious millennials.",
      "Tone dos: encouraging, educational. Donts: condescending, overly technical jargon.",
    ],
    generatedAnswer:
      "FitLife's brand voice is energetic, inclusive, and science-backed. The brand uses active voice and short sentences to communicate. Key values include accessibility, community, and evidence-based wellness, targeting health-conscious millennials aged 25-40. The tone should be encouraging and educational, avoiding condescending or overly technical language.",
  };

  const goodResult = await evaluateRAG(goodRAG, evalAgent);
  printEvalResult("Good RAG", goodResult);

  // ── 2. Bad RAG: irrelevant chunks, hallucinated facts ────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Test 2: Bad RAG Output (hallucination)");

  const badRAG: RAGEvalInput = {
    query: "What is FitLife's pricing strategy?",
    retrievedChunks: [
      "FitLife brand voice: energetic, inclusive, science-backed.",
      "Q4 2025 campaign achieved 12% engagement rate.",
      "Short-form video remains dominant for fitness content.",
    ],
    generatedAnswer:
      "FitLife uses a freemium pricing model with a $29.99/month premium tier. They offer annual discounts of 40% and a 30-day free trial. Enterprise plans start at $199/month with custom onboarding.",
  };

  const badResult = await evaluateRAG(badRAG, evalAgent);
  printEvalResult("Bad RAG", badResult);

  // ── 3. Partial RAG: relevant chunks but missed info ──────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Test 3: Partial RAG Output (low coverage)");

  const partialRAG: RAGEvalInput = {
    query: "What content formats perform best for FitLife?",
    retrievedChunks: [
      "Top performing content: carousel posts with workout tips (15% engagement), followed by Reels (10%).",
      "Worst performing: product-only posts without educational value (2% engagement).",
      "Q4 2025 'Move Your Way' campaign: 12% engagement rate, 3x above industry average.",
    ],
    generatedAnswer:
      "Carousel posts perform well for FitLife with 15% engagement.",
  };

  const partialResult = await evaluateRAG(partialRAG, evalAgent);
  printEvalResult("Partial RAG", partialResult);

  // ── Summary comparison ───────────────────────────────────

  console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
  console.log("  Summary Comparison\n");
  console.log(
    `  Good RAG:    ${(goodResult.overall * 100).toFixed(0)}% overall`
  );
  console.log(
    `  Bad RAG:     ${(badResult.overall * 100).toFixed(0)}% overall`
  );
  console.log(
    `  Partial RAG: ${(partialResult.overall * 100).toFixed(0)}% overall`
  );
  console.log(
    "\n  Good RAG should score highest (relevant, faithful, complete)."
  );
  console.log(
    "  Bad RAG should score lowest (irrelevant chunks, hallucinated answer)."
  );
  console.log(
    "  Partial RAG should be in between (relevant but incomplete)."
  );

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
