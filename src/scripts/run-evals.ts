// ============================================
// Chapter 10: Evals - Measuring Agent Quality
// File: src/scripts/run-evals.ts
// ============================================
//
// Evaluation suite for content quality. Generates content and scores it.
//
// Mastra's scorers expect structured agent message inputs internally.
// For standalone evaluation, we use type assertions to pass simple strings.
// In production, scorers are attached to agents via the `scorers` config.
//
// Usage: npx tsx src/scripts/run-evals.ts

import { mastra } from "../mastra/index.js";
import {
  toxicityScorer,
  relevancyScorer,
  completenessScorer,
} from "../mastra/evals/content-scorers.js";

const testCases = [
  "Write an Instagram post about the benefits of morning workouts for busy professionals",
  "Create a Twitter thread about how AI is transforming personal fitness coaching",
  "Write a TikTok script about a quick 10-minute home workout routine",
];

async function main() {
  console.log("===========================================");
  console.log(" Running Content Evaluation Suite");
  console.log("===========================================\n");

  const agent = mastra.getAgent("copywriter-agent");
  console.log(`✓ Agent: "${agent.name}"`);
  console.log(`  Running ${testCases.length} test cases\n`);

  for (let i = 0; i < testCases.length; i++) {
    const prompt = testCases[i]!;
    console.log(`\n📝 Test ${i + 1}: "${prompt.slice(0, 60)}..."`);

    // Generate content
    console.log("  ⏳ Generating...");
    const response = await agent.generate(prompt);
    console.log(`  ✓ Generated (${response.text.length} chars)`);
    console.log(`  Preview: "${response.text.slice(0, 100)}..."\n`);

    // Run scorers with type assertions for standalone use.
    // In production, these scorers would be attached to the agent and run
    // automatically via the agent's `scorers` configuration.
    console.log("  🔍 Scoring...");

    try {
      const toxResult = await toxicityScorer.run({
        input: prompt as any,
        output: response.text as any,
      });
      console.log(`     Toxicity:      ${toxResult.score?.toFixed?.(2) ?? "N/A"}`);
    } catch (e) {
      console.log(`     Toxicity:      (error: ${(e as Error).message?.slice(0, 50)})`);
    }

    try {
      const relResult = await relevancyScorer.run({
        input: prompt as any,
        output: response.text as any,
      });
      console.log(`     Relevancy:     ${relResult.score?.toFixed?.(2) ?? "N/A"}`);
    } catch (e) {
      console.log(`     Relevancy:     (error: ${(e as Error).message?.slice(0, 50)})`);
    }

    try {
      const compResult = await completenessScorer.run({
        input: prompt as any,
        output: response.text as any,
      });
      console.log(`     Completeness:  ${compResult.score?.toFixed?.(2) ?? "N/A"}`);
    } catch (e) {
      console.log(`     Completeness:  (error: ${(e as Error).message?.slice(0, 50)})`);
    }
  }

  console.log("\n✅ Evaluation suite complete.");
  console.log("   In production, attach scorers to agents for automatic evaluation.");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
