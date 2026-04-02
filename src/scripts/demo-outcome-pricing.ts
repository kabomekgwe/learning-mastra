// ============================================
// Chapter 76: Outcome-Based Pricing Demo
// File: src/scripts/demo-outcome-pricing.ts
// ============================================
//
// Demonstrates pay-per-result billing with idempotency,
// tiered pricing, and usage reporting.
//
// Usage: npx tsx src/scripts/demo-outcome-pricing.ts

import { OutcomePricingEngine } from "../config/outcome-pricing.js";

async function main() {
  console.log("===========================================");
  console.log("  Chapter 76: Outcome-Based Pricing Demo");
  console.log("  Pay-Per-Result Monetization");
  console.log("===========================================\n");

  const engine = new OutcomePricingEngine();

  // Define pricing tiers
  const tiers = [
    { outcomeType: "post_published", unitPrice: 0.5, description: "Social media post published" },
    { outcomeType: "campaign_completed", unitPrice: 5.0, description: "Full campaign cycle completed" },
    { outcomeType: "report_generated", unitPrice: 2.0, description: "Analytics report generated" },
    { outcomeType: "comment_replied", unitPrice: 0.25, description: "Community comment replied to" },
  ];

  console.log("Pricing Tiers:");
  for (const tier of tiers) {
    engine.defineTier(tier);
    console.log(`  ${tier.outcomeType}: $${tier.unitPrice.toFixed(2)} — ${tier.description}`);
  }

  const tenant = "brand-fitlife";

  // Simulate 15 billing events
  console.log(`\nSimulating billing events for tenant: ${tenant}\n`);

  const outcomes = [
    { type: "post_published", desc: "Instagram carousel — 5 workout tips", key: "post-001" },
    { type: "post_published", desc: "Twitter thread — nutrition myths", key: "post-002" },
    { type: "post_published", desc: "LinkedIn article — Q3 results", key: "post-003" },
    { type: "comment_replied", desc: "Reply to @sarah_fit question", key: "reply-001" },
    { type: "comment_replied", desc: "Reply to @gym_bro_99 comment", key: "reply-002" },
    { type: "comment_replied", desc: "Reply to @wellness_daily feedback", key: "reply-003" },
    { type: "comment_replied", desc: "Reply to @healthy_eats inquiry", key: "reply-004" },
    { type: "report_generated", desc: "Weekly engagement report", key: "report-001" },
    { type: "report_generated", desc: "Campaign ROI analysis", key: "report-002" },
    { type: "campaign_completed", desc: "Summer Shred Challenge campaign", key: "campaign-001" },
    { type: "post_published", desc: "TikTok video — morning routine", key: "post-004" },
    { type: "post_published", desc: "Instagram story — behind the scenes", key: "post-005" },
    { type: "comment_replied", desc: "Reply to @fitfam_club praise", key: "reply-005" },
    { type: "report_generated", desc: "Monthly content performance", key: "report-003" },
    { type: "campaign_completed", desc: "New Year Resolution campaign", key: "campaign-002" },
  ];

  let recorded = 0;
  for (const o of outcomes) {
    const event = engine.recordOutcome(tenant, o.type, o.desc, o.key);
    if (event) {
      recorded++;
      console.log(`  [BILLED] ${o.type} — $${event.totalAmount.toFixed(2)} — ${o.desc}`);
    }
  }
  console.log(`\nRecorded ${recorded} billing events.`);

  // Test idempotency
  console.log("\n--- Idempotency Test ---");
  const duplicate = engine.recordOutcome(tenant, "post_published", "Duplicate attempt", "post-001");
  console.log(`Duplicate key "post-001": ${duplicate === null ? "REJECTED (idempotency working)" : "ERROR — was not rejected"}`);

  // Generate report
  console.log("\n--- Usage Report ---");
  const report = engine.generateReport(tenant);
  console.log(`Tenant:       ${report.tenantId}`);
  console.log(`Period:       ${report.period}`);
  console.log(`Total Events: ${report.events.length}`);
  console.log(`Total Bill:   $${report.totalAmount.toFixed(2)}`);
  console.log("\nBreakdown by outcome type:");
  for (const [type, info] of Object.entries(report.byOutcomeType)) {
    const tier = tiers.find((t) => t.outcomeType === type);
    const { count, amount } = info as { count: number; amount: number };
    console.log(
      `  ${type}: ${count} x $${tier?.unitPrice.toFixed(2)} = $${amount.toFixed(2)}`
    );
  }

  console.log("\n=== Pricing Demo Complete ===");
}

main().catch(console.error);
