// ============================================
// Chapter 80: Agent-as-a-Service Catalog Demo
// File: src/scripts/demo-agent-catalog.ts
// ============================================
//
// Demonstrates an agent catalog with subscriptions, usage metering,
// and overage billing for Agent-as-a-Service monetization.
//
// Usage: npx tsx src/scripts/demo-agent-catalog.ts

import {
  AgentCatalog,
  DEFAULT_CATALOG_ENTRIES,
} from "../config/agent-catalog.js";

async function main() {
  console.log("===========================================");
  console.log("  Chapter 80: Agent-as-a-Service Catalog Demo");
  console.log("  Subscribable Digital Employees");
  console.log("===========================================\n");

  const catalog = new AgentCatalog();

  // Load catalog entries
  for (const entry of DEFAULT_CATALOG_ENTRIES) {
    catalog.addEntry(entry);
  }

  // Display full catalog
  console.log(catalog.formatCatalogForDisplay());

  // Subscribe tenant
  const tenant = "brand-fitlife";
  console.log(`--- Subscribing ${tenant} ---\n`);

  const sub1 = catalog.subscribe(tenant, "content-supervisor", "pro");
  console.log(
    `  Subscribed to Content Supervisor (pro): ${sub1.callsIncluded} calls included`
  );

  const sub2 = catalog.subscribe(tenant, "research-agent", "basic");
  console.log(
    `  Subscribed to Research Agent (basic): ${sub2.callsIncluded} calls included`
  );

  // Simulate usage
  console.log(`\n--- Simulating Usage ---\n`);

  // Use content-supervisor 10 times (well within 500 limit)
  for (let i = 1; i <= 10; i++) {
    const usage = catalog.recordUsage(tenant, "content-supervisor");
    if (i === 1 || i === 5 || i === 10) {
      console.log(
        `  content-supervisor call #${i}: allowed=${usage.allowed}, remaining=${usage.remaining}, overage=${usage.overage}`
      );
    }
  }

  // Use research-agent — simulate exceeding the 200 call limit
  console.log("\n  Simulating research-agent usage (200 included calls)...");
  for (let i = 1; i <= 205; i++) {
    const usage = catalog.recordUsage(tenant, "research-agent");
    if (i === 1 || i === 100 || i === 199 || i === 200 || i === 201 || i === 205) {
      const label = usage.overage ? "OVERAGE" : "included";
      console.log(
        `  research-agent call #${i}: remaining=${usage.remaining} [${label}]`
      );
    }
  }

  // Overage cost calculation
  const researchEntry = catalog.getEntry("research-agent");
  if (researchEntry) {
    const overageCalls = 5;
    const overageCost = overageCalls * researchEntry.pricing.overagePerCall;
    console.log(
      `\n  Overage: ${overageCalls} extra calls x $${researchEntry.pricing.overagePerCall}/call = $${overageCost.toFixed(2)}`
    );
  }

  // Catalog summary
  console.log("\n--- Catalog Summary ---");
  const summary = catalog.getSummary();
  console.log(`  Total Agents:  ${summary.totalAgents}`);
  console.log(`  Active:        ${summary.activeAgents}`);
  console.log(`  Beta:          ${summary.betaAgents}`);
  console.log(`  Subscriptions: ${summary.subscriptions}`);

  // Filter test
  console.log("\n--- Filter: Pro Tier Agents ---");
  const proAgents = catalog.listAvailable({ tier: "pro" });
  for (const agent of proAgents) {
    console.log(`  ${agent.displayName} — $${agent.pricing.monthlyPrice}/mo`);
  }

  console.log("\n=== Agent Catalog Demo Complete ===");
}

main().catch(console.error);
