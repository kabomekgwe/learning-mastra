// ============================================
// Chapter 10: Evals - Measuring Agent Quality
// File: src/index.ts
// ============================================
//
// This chapter introduces evaluation — measuring agent output quality.
// Scorers are designed to be attached to agents for live evaluation.
//
// For standalone evaluation, use the run-evals script:
//   npx tsx src/scripts/run-evals.ts

import { mastra } from "./mastra/index.js";

async function main() {
  console.log("===========================================");
  console.log(" Chapter 10: Evals - Measuring Agent Quality");
  console.log("===========================================\n");

  const agent = mastra.getAgent("copywriter-agent");
  console.log(`✓ Agent: "${agent.name}"\n`);

  // Quick demo: generate content
  const prompt =
    "Write a motivational Instagram post about starting your fitness journey in 2025";

  console.log(`📝 Prompt: "${prompt}"\n`);
  console.log("⏳ Generating content...");

  const response = await agent.generate(prompt);
  console.log("\n🤖 Generated content:");
  console.log("-------------------------------------------");
  console.log(response.text);
  console.log("-------------------------------------------\n");

  // Mastra's eval scorers are designed to work with the agent's internal
  // message format (MastraDBMessage arrays). For standalone scoring,
  // they're best used via the agent's `scorers` config or the eval script.
  //
  // Key scorer types available:
  // - Toxicity: Checks for harmful content (0=safe, 1=toxic)
  // - Tone: Matches content tone to target
  // - Relevancy: Checks if content addresses the prompt
  // - Completeness: Checks if all aspects are covered
  // - Bias: Detects bias in generated content
  // - Hallucination: Checks for factual errors
  //
  // In production (Ch28+), scorers run automatically via the agent's
  // `scorers` config with sampling (e.g., score 50% of requests).

  console.log("📊 Evaluation scorers available:");
  console.log("   • Toxicity — detects harmful/inappropriate content");
  console.log("   • Tone — checks if tone matches target");
  console.log("   • Relevancy — checks if content addresses the prompt");
  console.log("   • Completeness — checks if all points are covered");

  if (response.usage) {
    console.log(
      `\n📊 Tokens: ${response.usage.inputTokens ?? 0} in / ${response.usage.outputTokens ?? 0} out`
    );
  }

  console.log("\n  For the full evaluation suite, run:");
  console.log("  npx tsx src/scripts/run-evals.ts");

  console.log("\n✅ Chapter 10 complete! You understand agent evaluation.");
  console.log("   Next up: Chapter 11 — MCP Servers");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
