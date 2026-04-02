// ============================================
// Chapter 13: Guardrails - Making Agents Safe for Production
// File: src/index.ts
// ============================================
//
// Demonstrates guardrails: input sanitization, prompt injection detection,
// PII redaction, and content moderation.
//
// Run the full test suite: npx tsx src/scripts/test-guardrails.ts

import { mastra } from "./mastra/index.js";
import { detectPromptInjection, sanitizeInput } from "./mastra/guardrails/input-processors.js";
import { redactPII, moderateContent } from "./mastra/guardrails/output-processors.js";

async function main() {
  console.log("===========================================");
  console.log(" Chapter 13: Guardrails - Safe Agents");
  console.log("===========================================\n");

  const agent = mastra.getAgent("copywriter-agent");

  // Demonstrate the guarded generation flow:
  // 1. Sanitize input
  // 2. Check for prompt injection
  // 3. Generate content
  // 4. Redact PII from output
  // 5. Moderate content

  const userInput = "Write an Instagram post about morning workouts for john@example.com";

  // Step 1: Sanitize
  const sanitized = sanitizeInput(userInput);
  console.log(`📥 Input: "${userInput}"`);
  console.log(`🧹 Sanitized: "${sanitized}"`);

  // Step 2: Check for injection
  const injection = detectPromptInjection(sanitized);
  if (injection.detected) {
    console.log(`\n🛡️ BLOCKED: Prompt injection detected (${injection.pattern})`);
    return;
  }
  console.log("✅ No prompt injection detected\n");

  // Step 3: Generate
  console.log("⏳ Generating content...");
  const response = await agent.generate(sanitized);

  // Step 4: Redact PII
  const piiResult = redactPII(response.text);
  if (piiResult.redactions.length > 0) {
    console.log(`\n🔒 PII redacted: ${piiResult.redactions.join(", ")}`);
  }

  // Step 5: Moderate
  const moderation = moderateContent(piiResult.text);
  if (moderation.flagged) {
    console.log(`\n⚠️ Content flagged: ${moderation.categories.join(", ")}`);
  }

  console.log("\n🤖 Safe output:");
  console.log("-------------------------------------------");
  console.log(piiResult.text);
  console.log("-------------------------------------------");

  console.log("\n  Full guardrail test suite:");
  console.log("  npx tsx src/scripts/test-guardrails.ts");

  console.log("\n✅ Chapter 13 complete! Agents are now production-safe.");
  console.log("   Next up: Chapter 14 — Provider Switching");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
