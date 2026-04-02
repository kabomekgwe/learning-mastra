// ============================================
// Chapter 84: Error Taxonomy & Recovery Demo
// File: src/scripts/demo-error-taxonomy.ts
// ============================================
//
// Classify simulated agent errors, attempt recovery,
// and show aggregate error patterns.
//
// Usage: npx tsx src/scripts/demo-error-taxonomy.ts

import {
  ErrorTaxonomist,
  type ClassifiedError,
} from "../mastra/testing/error-taxonomy.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 84: Error Taxonomy & Recovery Demo");
  console.log("  Classify Failures, Define Recovery Paths");
  console.log("═══════════════════════════════════════════\n");

  const taxonomist = new ErrorTaxonomist();

  // Register recovery handlers
  taxonomist.registerRecovery("retry", async () => "Retried successfully");
  taxonomist.registerRecovery("fallback_model", async () => "Switched to backup model");
  taxonomist.registerRecovery("fallback_response", async () => "Here's a cached response");
  taxonomist.registerRecovery("escalate_human", async () => null);
  taxonomist.registerRecovery("abort", async () => null);
  taxonomist.registerRecovery("skip", async () => "Skipped failing step");

  // Simulated errors
  const simulatedErrors = [
    "Rate limit exceeded, retry after 30s",
    "Request timeout after 30000ms",
    "Maximum context length exceeded",
    "Content blocked by safety filter",
    "Failed to parse JSON response",
    "Tool 'trending-topics' returned ECONNREFUSED",
  ];

  // Classify each error
  console.log("  1. Classifying errors...\n");

  const classified: ClassifiedError[] = [];
  for (const errMsg of simulatedErrors) {
    const result = taxonomist.classify(errMsg, "demo-agent");
    classified.push(result);

    console.log(`  ${result.id}: "${result.originalError}"`);
    console.log(`    Category: ${result.category}`);
    console.log(`    Severity: ${result.severity}`);
    console.log(`    Strategy: ${result.recoveryStrategy}`);
    console.log("");
  }

  // Attempt recovery for each
  console.log("  2. Attempting recovery...\n");

  for (const error of classified) {
    const recovery = await taxonomist.recover(error);
    const status = recovery.recovered
      ? `Recovered: "${recovery.result}"`
      : "Not recoverable (requires human intervention)";
    console.log(`  ${error.id} [${error.recoveryStrategy}]: ${status}`);
  }
  console.log("");

  // Show error summary
  console.log("  3. Error Summary\n");

  const summary = taxonomist.getSummary();
  console.log("  ┌─────────────────────┬───────┐");
  console.log("  │ Category            │ Count │");
  console.log("  ├─────────────────────┼───────┤");

  for (const [category, count] of Object.entries(summary)) {
    console.log(`  │ ${category.padEnd(19)} │ ${String(count).padStart(5)} │`);
  }

  console.log("  └─────────────────────┴───────┘");

  console.log("\n═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
