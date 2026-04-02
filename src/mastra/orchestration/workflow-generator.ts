// ============================================
// Chapter 70: Automatic Workflow Generation
// File: src/mastra/orchestration/workflow-generator.ts
// ============================================
//
// Agents design their own multi-step pipelines dynamically at runtime.
// Given a goal and available agents/tools, the system generates
// an optimal workflow rather than using a hardcoded pipeline.
//
// KEY CONCEPTS:
// 1. Capability catalog — what agents and tools are available
// 2. Goal analysis — decompose goal into required capabilities
// 3. Pipeline synthesis — chain capabilities into optimal order
// 4. Validation — check that the pipeline is executable

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface AvailableCapability {
  id: string;
  type: "agent" | "tool";
  name: string;
  description: string;
  inputType: string;
  outputType: string;
}

export interface GeneratedStep {
  stepId: number;
  capabilityId: string;
  capabilityType: "agent" | "tool";
  prompt: string;
  dependsOn: number[];
}

export interface GeneratedWorkflow {
  goal: string;
  steps: GeneratedStep[];
  estimatedSteps: number;
  reasoning: string;
}

const workflowSchema = z.object({
  steps: z.array(
    z.object({
      stepId: z.number(),
      capabilityId: z.string(),
      prompt: z.string(),
      dependsOn: z.array(z.number()),
    }),
  ),
  reasoning: z.string(),
});

export class WorkflowGenerator {
  private designerAgent: Agent;
  private capabilities: AvailableCapability[] = [];

  constructor(designerAgent: Agent) {
    this.designerAgent = designerAgent;
  }

  /** Register a single capability. */
  registerCapability(cap: AvailableCapability): void {
    this.capabilities.push(cap);
  }

  /** Register multiple capabilities at once. */
  registerMany(caps: AvailableCapability[]): void {
    this.capabilities.push(...caps);
  }

  /** Generate a workflow for a given goal. */
  async generate(goal: string): Promise<GeneratedWorkflow> {
    const catalog = this.capabilities
      .map(
        (c) =>
          `- ${c.id} (${c.type}): ${c.description} | Input: ${c.inputType} | Output: ${c.outputType}`,
      )
      .join("\n");

    const prompt =
      `You are a workflow designer. Given a goal and available capabilities, ` +
      `design an optimal multi-step pipeline.\n\n` +
      `GOAL: ${goal}\n\n` +
      `AVAILABLE CAPABILITIES:\n${catalog}\n\n` +
      `Rules:\n` +
      `- Use ONLY capability IDs from the catalog above\n` +
      `- Step 1 must have dependsOn: [] (empty array)\n` +
      `- Each step's prompt should describe what that step does\n` +
      `- Steps can depend on earlier steps (by stepId)\n` +
      `- Use the minimum number of steps needed\n` +
      `- Order steps logically: research before creation, creation before review`;

    const result = await this.designerAgent.generate(prompt, {
      structuredOutput: { schema: workflowSchema },
    });

    const parsed = result.object as z.infer<typeof workflowSchema>;

    // Enrich steps with capability type from catalog
    const steps: GeneratedStep[] = parsed.steps.map((step) => {
      const cap = this.capabilities.find((c) => c.id === step.capabilityId);
      return {
        ...step,
        capabilityType: cap?.type ?? "agent",
      };
    });

    return {
      goal,
      steps,
      estimatedSteps: steps.length,
      reasoning: parsed.reasoning,
    };
  }

  /** Validate a generated workflow for correctness. */
  validate(workflow: GeneratedWorkflow): { valid: boolean; errors: string[] } {
    const errors: string[] = [];
    const capIds = new Set(this.capabilities.map((c) => c.id));
    const stepIds = new Set(workflow.steps.map((s) => s.stepId));

    for (const step of workflow.steps) {
      // Check capability exists
      if (!capIds.has(step.capabilityId)) {
        errors.push(`Step ${step.stepId}: unknown capability '${step.capabilityId}'`);
      }

      // Check dependencies reference existing steps
      for (const dep of step.dependsOn) {
        if (!stepIds.has(dep)) {
          errors.push(`Step ${step.stepId}: depends on non-existent step ${dep}`);
        }
        if (dep >= step.stepId) {
          errors.push(`Step ${step.stepId}: depends on later/same step ${dep} (circular)`);
        }
      }
    }

    // Check step 1 has no dependencies
    const firstStep = workflow.steps.find((s) => s.stepId === 1);
    if (firstStep && firstStep.dependsOn.length > 0) {
      errors.push("Step 1 must have no dependencies");
    }

    return { valid: errors.length === 0, errors };
  }
}
