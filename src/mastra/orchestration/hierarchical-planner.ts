// ============================================
// Chapter 61: Hierarchical Planning
// File: src/mastra/orchestration/hierarchical-planner.ts
// ============================================
//
// A planner agent decomposes complex goals into structured plans
// with milestones. Executor agents carry out each step.
// After each milestone, the plan is updated based on results.
//
// KEY CONCEPTS:
// 1. Goal decomposition — break high-level goal into milestones
// 2. Step assignment — map steps to specialist agents
// 3. Plan-execute-replan cycle — adapt based on results
// 4. Milestone tracking — progress visibility

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface PlanStep {
  id: number;
  description: string;
  assignedAgentId: string;
  status: "pending" | "in_progress" | "completed" | "failed";
  result?: string;
  dependencies: number[]; // step IDs that must complete first
}

export interface Plan {
  goal: string;
  steps: PlanStep[];
  currentStep: number;
  completed: boolean;
}

export interface PlanExecutionResult {
  plan: Plan;
  results: Map<number, string>;
  completedSteps: number;
  totalSteps: number;
  success: boolean;
}

/** Structured output schema for the planner agent. */
const planSchema = z.object({
  steps: z.array(
    z.object({
      id: z.number(),
      description: z.string(),
      assignedAgentId: z.string(),
      dependencies: z.array(z.number()),
    }),
  ),
});

/**
 * Hierarchical planner: decomposes goals into steps, assigns agents,
 * executes respecting dependencies, and supports replanning.
 */
export class HierarchicalPlanner {
  constructor(
    private plannerAgent: Agent,
    private executorAgents: Map<string, Agent>,
  ) {}

  /** Ask the planner agent to decompose a goal into steps. */
  async createPlan(goal: string): Promise<Plan> {
    const agentList = Array.from(this.executorAgents.keys()).join(", ");
    const prompt = `Decompose this goal into 3-7 concrete, actionable steps.

Available specialist agents: ${agentList}

Assign each step to the most appropriate agent. Consider dependencies:
- Research must precede content creation
- Content must precede review
- Analytics can run in parallel with content tasks

Goal: ${goal}

Return a JSON object with a "steps" array. Each step has: id (number starting at 1), description, assignedAgentId (must be one of the available agents), dependencies (array of step IDs that must complete first, use empty array if none).`;

    const response = await this.plannerAgent.generate(prompt, {
      structuredOutput: { schema: planSchema },
    });

    const parsed = response.object as z.infer<typeof planSchema>;

    const steps: PlanStep[] = parsed.steps.map((s) => ({
      ...s,
      status: "pending" as const,
    }));

    return { goal, steps, currentStep: 0, completed: false };
  }

  /** Execute a plan, respecting step dependencies. */
  async executePlan(plan: Plan): Promise<PlanExecutionResult> {
    const results = new Map<number, string>();
    const completed = new Set<number>();

    while (completed.size < plan.steps.length) {
      // Find steps whose dependencies are all completed
      const ready = plan.steps.filter(
        (s) =>
          s.status === "pending" &&
          s.dependencies.every((depId) => completed.has(depId)),
      );

      if (ready.length === 0 && completed.size < plan.steps.length) {
        // Deadlock or all remaining steps failed
        break;
      }

      // Execute ready steps in parallel
      await Promise.all(
        ready.map(async (step) => {
          step.status = "in_progress";
          const agent = this.executorAgents.get(step.assignedAgentId);

          if (!agent) {
            step.status = "failed";
            step.result = `Agent "${step.assignedAgentId}" not found`;
            return;
          }

          try {
            // Build context from dependency results
            const context = step.dependencies
              .map((depId) => {
                const depStep = plan.steps.find((s) => s.id === depId);
                return depStep
                  ? `[${depStep.description}]: ${results.get(depId) ?? "no result"}`
                  : "";
              })
              .filter(Boolean)
              .join("\n");

            const prompt = context
              ? `Based on previous work:\n${context}\n\nYour task: ${step.description}`
              : step.description;

            const response = await agent.generate(prompt);
            step.result = response.text ?? "";
            step.status = "completed";
            results.set(step.id, step.result);
            completed.add(step.id);
          } catch (err) {
            step.status = "failed";
            step.result = `Error: ${err instanceof Error ? err.message : String(err)}`;
          }
        }),
      );
    }

    plan.completed = completed.size === plan.steps.length;

    return {
      plan,
      results,
      completedSteps: completed.size,
      totalSteps: plan.steps.length,
      success: plan.completed,
    };
  }

  /** Send current plan + feedback to the planner for replanning. */
  async replan(plan: Plan, feedback: string): Promise<Plan> {
    const stepSummary = plan.steps
      .map(
        (s) =>
          `Step ${s.id} [${s.status}] (${s.assignedAgentId}): ${s.description}${s.result ? ` -> ${s.result.slice(0, 100)}` : ""}`,
      )
      .join("\n");

    const prompt = `The following plan needs adjustment.

Original goal: ${plan.goal}

Current plan status:
${stepSummary}

Feedback: ${feedback}

Create an updated plan with the same format. Keep completed steps, adjust or replace pending/failed steps. Return 3-7 steps total.`;

    return this.createPlan(prompt);
  }
}
