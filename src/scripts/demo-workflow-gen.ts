// ============================================
// Chapter 70: Automatic Workflow Generation Demo
// File: src/scripts/demo-workflow-gen.ts
// ============================================
//
// Demonstrates agents designing their own multi-step pipelines
// at runtime rather than using hardcoded workflows.
//
// Usage: npx tsx src/scripts/demo-workflow-gen.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import {
  WorkflowGenerator,
  type AvailableCapability,
  type GeneratedWorkflow,
} from "../mastra/orchestration/workflow-generator.js";

function logWorkflow(workflow: GeneratedWorkflow, validation: { valid: boolean; errors: string[] }): void {
  console.log(`  🎯 Goal: ${workflow.goal}`);
  console.log(`  📐 Steps: ${workflow.estimatedSteps}`);
  console.log(`  💭 Reasoning: ${workflow.reasoning.slice(0, 200)}\n`);

  for (const step of workflow.steps) {
    const deps = step.dependsOn.length > 0 ? `depends on [${step.dependsOn.join(", ")}]` : "no dependencies";
    console.log(`    Step ${step.stepId}: ${step.capabilityId} (${step.capabilityType})`);
    console.log(`      Prompt: ${step.prompt.slice(0, 100)}`);
    console.log(`      Dependencies: ${deps}\n`);
  }

  console.log(`  Validation: ${validation.valid ? "PASSED" : "FAILED"}`);
  if (!validation.valid) {
    for (const err of validation.errors) {
      console.log(`    Error: ${err}`);
    }
  }
  console.log();
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 70: Automatic Workflow Generation");
  console.log("  Self-Designing Agent Pipelines");
  console.log("═══════════════════════════════════════════\n");

  // Create the workflow designer agent
  const designerAgent = new Agent({
    id: "workflow-designer",
    name: "Workflow Designer",
    instructions:
      "You are a workflow designer for a social media AI agency. " +
      "Given a goal and available capabilities, you design optimal multi-step pipelines. " +
      "Always put research before content creation, and review after creation. " +
      "Use the minimum steps necessary. Be practical and efficient.",
    model: getModel("structured"),
  });

  const generator = new WorkflowGenerator(designerAgent);

  // Register capabilities matching existing project agents
  const capabilities: AvailableCapability[] = [
    {
      id: "research-agent",
      type: "agent",
      name: "Research Agent",
      description: "Researches trends, competitors, and audience insights for social media",
      inputType: "research query string",
      outputType: "research report with data and insights",
    },
    {
      id: "copywriter-agent",
      type: "agent",
      name: "Copywriter Agent",
      description: "Writes social media captions, posts, and copy in brand voice",
      inputType: "content brief or topic",
      outputType: "social media copy with captions",
    },
    {
      id: "hashtag-agent",
      type: "agent",
      name: "Hashtag Agent",
      description: "Generates and optimizes hashtag sets for social media posts",
      inputType: "post content or topic",
      outputType: "optimized hashtag set with reach estimates",
    },
    {
      id: "review-agent",
      type: "agent",
      name: "Review Agent",
      description: "Reviews content for quality, brand alignment, and compliance",
      inputType: "draft content for review",
      outputType: "review feedback with approval/revision status",
    },
    {
      id: "engagement-analyzer",
      type: "agent",
      name: "Engagement Analyzer",
      description: "Analyzes engagement metrics and predicts post performance",
      inputType: "post content or historical metrics",
      outputType: "engagement prediction and optimization suggestions",
    },
  ];

  generator.registerMany(capabilities);

  console.log("🔹 Registered Capabilities\n");
  for (const cap of capabilities) {
    console.log(`  - ${cap.id} (${cap.type}): ${cap.description}`);
  }
  console.log();

  // --- Workflow 1: Complex campaign ---
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Workflow 1: Complex Instagram Campaign\n");

  const complexWorkflow = await generator.generate(
    "Create an Instagram campaign about sustainable fashion including trend research, " +
      "content creation, hashtag optimization, and quality review",
  );
  const complexValidation = generator.validate(complexWorkflow);
  logWorkflow(complexWorkflow, complexValidation);

  // --- Workflow 2: Simple tweet ---
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Workflow 2: Quick Tweet\n");

  const simpleWorkflow = await generator.generate("Quick tweet about Monday motivation");
  const simpleValidation = generator.validate(simpleWorkflow);
  logWorkflow(simpleWorkflow, simpleValidation);

  // --- Comparison ---
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Complexity Comparison\n");
  console.log(`  Complex campaign: ${complexWorkflow.estimatedSteps} steps`);
  console.log(`  Quick tweet:      ${simpleWorkflow.estimatedSteps} steps`);
  console.log(`  Ratio:            ${(complexWorkflow.estimatedSteps / Math.max(simpleWorkflow.estimatedSteps, 1)).toFixed(1)}x\n`);

  console.log("  ✅ Workflows are generated dynamically based on goal complexity.");
  console.log("  ✅ The agent selects only the capabilities needed for each task.");
  console.log("  ✅ Dependencies ensure correct execution order.");
  console.log("  ✅ Validation catches invalid capability references and circular deps.\n");
}

main().catch(console.error);
