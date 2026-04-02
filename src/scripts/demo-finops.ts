// ============================================
// Chapter 71: Agent FinOps Demo
// File: src/scripts/demo-finops.ts
// ============================================
//
// Demonstrates token cost tracking, budget enforcement,
// and cost reporting across agents and workflows.
//
// Usage: npx tsx src/scripts/demo-finops.ts

import { FinOpsTracker } from "../config/finops.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 71: Agent FinOps — Token Economics");
  console.log("  Cost Attribution, Budgets & Reporting");
  console.log("═══════════════════════════════════════════\n");

  const tracker = new FinOpsTracker();

  // --- Step 1: Set budget ---
  console.log("1. Setting budget for tenant 'brand-fitlife': $50/month\n");
  tracker.setBudget("brand-fitlife", 50, 0.8);

  // --- Step 2: Simulate usage records ---
  console.log("2. Simulating 10 usage records across agents:\n");

  const usageData = [
    // 3 from content-supervisor (quality model, expensive)
    { agentId: "content-supervisor", model: "cogito-2.1:671b", inputTokens: 4000, outputTokens: 2000, workflowId: "content-pipeline" },
    { agentId: "content-supervisor", model: "cogito-2.1:671b", inputTokens: 3500, outputTokens: 1800, workflowId: "content-pipeline" },
    { agentId: "content-supervisor", model: "cogito-2.1:671b", inputTokens: 5000, outputTokens: 3000, workflowId: "content-pipeline" },
    // 3 from intent-router (fast model, cheap)
    { agentId: "intent-router", model: "gemma3", inputTokens: 500, outputTokens: 200, workflowId: "routing" },
    { agentId: "intent-router", model: "gemma3", inputTokens: 400, outputTokens: 150, workflowId: "routing" },
    { agentId: "intent-router", model: "gemma3", inputTokens: 600, outputTokens: 250, workflowId: "routing" },
    // 2 from research-agent (reasoning model, medium)
    { agentId: "research-agent", model: "deepseek-v3", inputTokens: 3000, outputTokens: 1500, workflowId: "research" },
    { agentId: "research-agent", model: "deepseek-v3", inputTokens: 2500, outputTokens: 1200, workflowId: "research" },
    // 2 from review-agent (quality model, medium)
    { agentId: "review-agent", model: "mistral-large", inputTokens: 2000, outputTokens: 1000, workflowId: "review" },
    { agentId: "review-agent", model: "mistral-large", inputTokens: 1800, outputTokens: 900, workflowId: "review" },
  ];

  for (const data of usageData) {
    const record = tracker.track({ ...data, tenantId: "brand-fitlife" });
    console.log(
      `  ${record.agentId.padEnd(22)} | ${record.model.padEnd(18)} | ` +
      `${(record.inputTokens + record.outputTokens).toString().padStart(6)} tokens | ` +
      `$${record.cost.toFixed(6)}`
    );
  }

  // --- Step 3: Generate cost report ---
  console.log("\n3. Cost Report for brand-fitlife:\n");
  const report = tracker.generateReport("brand-fitlife");

  console.log(`  Period: ${report.period}`);
  console.log(`  Total Cost: $${report.totalCost.toFixed(6)}`);
  console.log(`  Budget Utilization: ${(report.budgetUtilization * 100).toFixed(4)}%\n`);

  console.log("  Cost by Agent:");
  for (const [agent, cost] of Object.entries(report.byAgent)) {
    console.log(`    ${agent.padEnd(22)} $${cost.toFixed(6)}`);
  }

  console.log("\n  Cost by Workflow:");
  for (const [workflow, cost] of Object.entries(report.byWorkflow)) {
    console.log(`    ${workflow.padEnd(22)} $${cost.toFixed(6)}`);
  }

  console.log("\n  Top 3 Expensive Operations:");
  for (const op of report.topExpensiveOps) {
    console.log(`    $${op.cost.toFixed(6)} — ${op.description}`);
  }

  // --- Step 4: Check budget status ---
  console.log("\n4. Budget Status:\n");
  const status = tracker.checkBudget("brand-fitlife");
  console.log(`  Allowed: ${status.allowed}`);
  console.log(`  Remaining: $${status.remaining.toFixed(6)}`);
  console.log(`  Warning: ${status.warning}`);

  // --- Step 5: Simulate budget breach ---
  console.log("\n5. Simulating budget breach (massive usage):\n");

  // Add a huge usage to blow the budget
  tracker.track({
    agentId: "content-supervisor",
    model: "cogito-2.1:671b",
    inputTokens: 50_000_000,
    outputTokens: 30_000_000,
    tenantId: "brand-fitlife",
    workflowId: "runaway-workflow",
  });

  const breachedStatus = tracker.checkBudget("brand-fitlife");
  console.log(`  Allowed: ${breachedStatus.allowed}`);
  console.log(`  Remaining: $${breachedStatus.remaining.toFixed(2)}`);
  console.log(`  Warning: ${breachedStatus.warning}`);
  console.log("\n  Budget breached — requests should be blocked.");
}

main().catch(console.error);
