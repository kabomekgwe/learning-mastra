// ============================================
// Chapter 77: Compliance-Aware Publishing Demo
// File: src/scripts/demo-compliance.ts
// ============================================
//
// Demonstrates platform-specific and regulatory compliance checks
// before publishing social media content.
//
// Usage: npx tsx src/scripts/demo-compliance.ts

import {
  ComplianceEngine,
  ftcSponsoredDisclosure,
  noMedicalClaimsInContent,
  gdprConsentLanguage,
  platformCharacterLimit,
  noFinancialAdvice,
  type PublishContext,
  type ComplianceCheckResult,
} from "../mastra/safety/compliance.js";

function printResult(label: string, result: ComplianceCheckResult): void {
  const status = result.approved ? "APPROVED" : "BLOCKED";
  const review = result.requiresHumanReview ? " (NEEDS HUMAN REVIEW)" : "";
  console.log(`\n--- ${label} ---`);
  console.log(`  Status: ${status}${review}`);

  if (result.appliedRules.length > 0) {
    console.log("  Applied Rules:");
    for (const rule of result.appliedRules) {
      console.log(`    [${rule.action.toUpperCase()}] ${rule.ruleId}: ${rule.detail}`);
    }
  } else {
    console.log("  No rules triggered.");
  }

  if (result.modifiedContent) {
    console.log(`  Modified Content: "${result.modifiedContent.slice(0, 120)}..."`);
  }

  console.log("  Audit Trail:");
  for (const entry of result.auditTrail) {
    console.log(`    ${entry.rule} -> ${entry.result}`);
  }
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 77: Compliance-Aware Publishing Demo");
  console.log("  Regulatory & Platform Rule Enforcement");
  console.log("===========================================\n");

  const engine = new ComplianceEngine();

  // Register all rules
  const rules = [
    ftcSponsoredDisclosure,
    noMedicalClaimsInContent,
    gdprConsentLanguage,
    platformCharacterLimit,
    noFinancialAdvice,
  ];
  for (const rule of rules) {
    engine.addRule(rule);
    console.log(`  Loaded rule: ${rule.name}`);
  }

  // Scenario 1: Normal post (passes)
  const result1 = engine.check(
    "5 morning habits that changed my productivity this year. Thread below!",
    { platform: "instagram", isSponsored: false, contentType: "caption" }
  );
  printResult("Scenario 1: Normal Post", result1);

  // Scenario 2: Sponsored post missing disclosure (auto-injected)
  const result2 = engine.check(
    "Loving the new FitLife protein powder! Perfect for post-workout recovery.",
    { platform: "instagram", isSponsored: true, contentType: "caption" }
  );
  printResult("Scenario 2: Sponsored Post (missing disclosure)", result2);

  // Scenario 3: Health supplement with medical claim (blocked)
  const result3 = engine.check(
    "Our supplement is clinically proven to boost your immune system and treats fatigue fast!",
    { platform: "instagram", industry: "health", isSponsored: false, contentType: "caption" }
  );
  printResult("Scenario 3: Medical Claims", result3);

  // Scenario 4: Tweet over 280 chars (blocked)
  const longTweet =
    "This is a really long tweet that goes on and on about our amazing new product launch " +
    "and all the incredible features it has and how it will change your life forever and " +
    "you should definitely check it out right now because it is the best thing since sliced " +
    "bread and we are so excited to share it with the world today!";
  const result4 = engine.check(longTweet, {
    platform: "twitter",
    isSponsored: false,
    contentType: "tweet",
  });
  printResult(`Scenario 4: Tweet Over Limit (${longTweet.length} chars)`, result4);

  // Scenario 5: Financial services with "guaranteed returns" (blocked)
  const result5 = engine.check(
    "Invest now in our fund for guaranteed returns of 20% annually! Risk-free investment opportunity.",
    { platform: "linkedin", industry: "finance", isSponsored: false, contentType: "post" }
  );
  printResult("Scenario 5: Financial Advice", result5);

  console.log("\n=== Compliance Demo Complete ===");
}

main().catch(console.error);
