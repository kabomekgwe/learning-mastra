// ============================================
// Chapter 58: Output Verification Chain Demo
// File: src/scripts/demo-verification.ts
// ============================================
//
// Demonstrates Chain of Verification (CoVe): extracts claims from
// agent output, verifies each independently, and produces a revised
// output with flagged claims removed or corrected.
//
// Usage: npx tsx src/scripts/demo-verification.ts

import { mastra } from "../mastra/index.js";
import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import { verifyOutput } from "../mastra/orchestration/verification-chain.js";

/** Verifier agent — dedicated to fact-checking and claim verification. */
const verifierAgent = new Agent({
  id: "verifier-agent",
  name: "Verifier",
  instructions: `You are a rigorous fact-checker for social media marketing content.
Your job is to verify claims for accuracy and brand safety.

When extracting claims:
- Break text into individual factual statements
- Each claim should be independently verifiable

When verifying claims:
- Flag unsupported statistics or percentages without sources
- Flag absolute claims ("best", "guaranteed", "proven")
- Flag specific numbers that could be fabricated
- Accept general well-known facts and reasonable marketing language
- Set confidence 0-1 based on how certain you are

When rewriting:
- Remove or soften flagged claims
- Keep the marketing tone intact
- Preserve verified information`,
  model: getModel("reasoning"),
});

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 58: Output Verification Chain");
  console.log("  Chain of Verification (CoVe) for Hallucination Reduction");
  console.log("═══════════════════════════════════════════\n");

  // Step 1: Generate content via copywriter agent
  console.log("━━━ Step 1: Generate Content ━━━\n");
  const copywriter = mastra.getAgent("copywriter-agent");
  const topic = "Benefits of AI-powered fitness tracking in 2025";

  console.log(`  📋 Topic: ${topic}`);
  console.log("  ✍️  Generating content...\n");

  const generated = await copywriter.generate(
    `Write a short social media post (3-4 sentences) about: ${topic}. Include specific benefits and statistics.`
  );

  console.log("  📝 Generated content:");
  console.log("  ─────────────────────────────────────");
  console.log(`  ${generated.text.split("\n").join("\n  ")}`);
  console.log("  ─────────────────────────────────────\n");

  // Step 2: Verify the output
  console.log("━━━ Step 2: Verify Claims ━━━\n");
  console.log("  🔍 Extracting and verifying claims...\n");

  const result = await verifyOutput(
    generated.text,
    "Social media post about AI fitness tracking for a health tech brand",
    verifierAgent
  );

  // Step 3: Display claim-by-claim results
  console.log("  📊 Claim Verification Results:");
  console.log("  ─────────────────────────────────────");
  for (const claim of result.claims) {
    const icon = claim.verified ? "✅" : "🚩";
    const conf = `${(claim.confidence * 100).toFixed(0)}%`;
    console.log(`  ${icon} [${conf}] "${claim.text}"`);
    if (claim.issue) {
      console.log(`     ⚠️  Issue: ${claim.issue}`);
    }
  }
  console.log("  ─────────────────────────────────────\n");

  // Step 4: Show revised output
  console.log("━━━ Step 3: Revised Output ━━━\n");
  console.log("  📝 Revised content:");
  console.log("  ─────────────────────────────────────");
  console.log(`  ${result.revisedOutput.split("\n").join("\n  ")}`);
  console.log("  ─────────────────────────────────────\n");

  // Summary
  console.log("━━━ Verification Summary ━━━\n");
  console.log(`  📈 Total claims:       ${result.claims.length}`);
  console.log(`  ✅ Verified:           ${result.verifiedCount}`);
  console.log(`  🚩 Flagged:            ${result.flaggedCount}`);
  console.log(
    `  📊 Verification rate:  ${(result.verificationRate * 100).toFixed(1)}%`
  );
  console.log("\n✅ Verification chain demo complete.");
}

main().catch(console.error);
