// ============================================
// Chapter 61: Hierarchical Planning Demo
// File: src/scripts/demo-planner.ts
// ============================================
//
// Demonstrates goal decomposition into a structured plan, followed
// by step-by-step execution with specialist agents.
//
// Usage: npx tsx src/scripts/demo-planner.ts

import { Agent } from "@mastra/core/agent";
import { mastra } from "../mastra/index.js";
import { plannerAgent } from "../mastra/agents/planner-agent.js";
import { HierarchicalPlanner } from "../mastra/orchestration/hierarchical-planner.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 61: Hierarchical Planning Demo");
  console.log("  Goal Decomposition & Execution");
  console.log("═══════════════════════════════════════════\n");

  // Build executor agent map from mastra
  const executorIds = [
    "research-agent",
    "copywriter-agent",
    "hashtag-agent",
    "review-agent",
    "engagement-analyzer",
  ];

  const executors = new Map<string, Agent>();
  for (const id of executorIds) {
    executors.set(id, mastra.getAgent(id as any) as unknown as Agent);
  }

  const planner = new HierarchicalPlanner(
    plannerAgent as unknown as Agent,
    executors,
  );

  const goal =
    "Create a week-long Instagram content series about AI in healthcare for a medical startup";

  console.log(`  🎯 Goal: ${goal}\n`);

  // --- Phase 1: Create plan ---
  console.log("━━━ Phase 1: Planning ━━━\n");

  const plan = await planner.createPlan(goal);

  console.log(`  📋 Plan generated: ${plan.steps.length} steps\n`);
  for (const step of plan.steps) {
    const deps =
      step.dependencies.length > 0
        ? ` (depends on: ${step.dependencies.join(", ")})`
        : " (no dependencies)";
    console.log(`  ${step.id}. [${step.assignedAgentId}] ${step.description}${deps}`);
  }

  // --- Phase 2: Execute plan ---
  console.log("\n━━━ Phase 2: Execution ━━━\n");

  const result = await planner.executePlan(plan);

  for (const step of result.plan.steps) {
    const icon = step.status === "completed" ? "✅" : "❌";
    console.log(`  ${icon} Step ${step.id}: ${step.description}`);
    console.log(`     Agent: ${step.assignedAgentId}`);
    console.log(`     Status: ${step.status}`);
    if (step.result) {
      const preview = step.result.slice(0, 150).replace(/\n/g, " ");
      console.log(`     Result: ${preview}...`);
    }
    console.log();
  }

  // --- Summary ---
  console.log("━━━ Execution Summary ━━━\n");
  console.log(`  📊 Completed: ${result.completedSteps}/${result.totalSteps}`);
  console.log(`  ${result.success ? "✅ Plan fully executed" : "⚠️  Plan partially executed"}`);
}

main().catch(console.error);
