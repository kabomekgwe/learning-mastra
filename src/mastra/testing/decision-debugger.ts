// ============================================
// Chapter 82: Agent Decision Debugger
// File: src/mastra/testing/decision-debugger.ts
// ============================================
//
// Trace why an agent made a specific decision. Step-by-step
// reasoning replay with tool call inspection.
//
// KEY CONCEPTS:
// 1. Decision trace — structured log of agent reasoning
// 2. Tool call replay — see what tools were called and why
// 3. Decision points — where the agent chose between options
// 4. Counterfactual analysis — what would happen with different input

import { z } from "zod";
import { Agent } from "@mastra/core/agent";

// ── Types ──────────────────────────────────────────────────

export interface DecisionStep {
  step: number;
  type: "reasoning" | "tool_call" | "output";
  content: string;
  timestamp: number;
  metadata?: Record<string, string>;
}

export interface DecisionTrace {
  agentId: string;
  input: string;
  output: string;
  steps: DecisionStep[];
  totalDurationMs: number;
  toolCallCount: number;
}

export interface CounterfactualResult {
  originalInput: string;
  modifiedInput: string;
  originalOutput: string;
  modifiedOutput: string;
  divergencePoint: string;
}

// ── Structured output schemas ──────────────────────────────

const reasoningStepsSchema = z.object({
  reasoning_steps: z.array(
    z.object({
      step: z.number(),
      thought: z.string(),
      action: z.string(),
    })
  ),
  final_answer: z.string(),
});

const divergenceSchema = z.object({
  divergence_point: z.string(),
  explanation: z.string(),
});

// ── Decision Debugger ──────────────────────────────────────

export class DecisionDebugger {
  /**
   * Trace an agent's decision-making process on a given input.
   * Uses a meta-prompt to extract step-by-step reasoning.
   */
  async trace(agent: Agent, input: string): Promise<DecisionTrace> {
    const start = Date.now();

    const metaPrompt = [
      `Think step-by-step about this request. For each step, explain your thought process and what action you would take.`,
      ``,
      `Request: ${input}`,
      ``,
      `Break down your reasoning into numbered steps. Each step should have a "thought" (what you're considering) and an "action" (what you decide to do).`,
      `Then provide your final answer.`,
    ].join("\n");

    const response = await agent.generate(metaPrompt, {
      structuredOutput: { schema: reasoningStepsSchema },
    });

    const parsed = response.object as z.infer<typeof reasoningStepsSchema>;
    const end = Date.now();

    const steps: DecisionStep[] = parsed.reasoning_steps.map((rs) => ({
      step: rs.step,
      type: "reasoning" as const,
      content: `${rs.thought} → ${rs.action}`,
      timestamp: start + (rs.step * (end - start)) / (parsed.reasoning_steps.length || 1),
      metadata: { thought: rs.thought, action: rs.action },
    }));

    // Add final output step
    steps.push({
      step: steps.length + 1,
      type: "output",
      content: parsed.final_answer,
      timestamp: end,
    });

    return {
      agentId: (agent as any).id ?? "unknown",
      input,
      output: parsed.final_answer,
      steps,
      totalDurationMs: end - start,
      toolCallCount: steps.filter((s) => s.type === "tool_call").length,
    };
  }

  /**
   * Compare agent output on two different inputs to find where reasoning diverges.
   */
  async counterfactual(
    agent: Agent,
    originalInput: string,
    modifiedInput: string
  ): Promise<CounterfactualResult> {
    // Run agent on both inputs
    const [originalResponse, modifiedResponse] = await Promise.all([
      agent.generate(originalInput),
      agent.generate(modifiedInput),
    ]);

    const originalOutput = originalResponse.text;
    const modifiedOutput = modifiedResponse.text;

    // Ask agent to identify divergence
    const divergencePrompt = [
      `Compare these two responses and identify where the reasoning diverged.`,
      ``,
      `Input A: ${originalInput}`,
      `Response A: ${originalOutput.slice(0, 500)}`,
      ``,
      `Input B: ${modifiedInput}`,
      `Response B: ${modifiedOutput.slice(0, 500)}`,
      ``,
      `Identify the key point where the reasoning paths split and explain why.`,
    ].join("\n");

    const divergenceResponse = await agent.generate(divergencePrompt, {
      structuredOutput: { schema: divergenceSchema },
    });

    const parsed = divergenceResponse.object as z.infer<typeof divergenceSchema>;

    return {
      originalInput,
      modifiedInput,
      originalOutput,
      modifiedOutput,
      divergencePoint: `${parsed.divergence_point}: ${parsed.explanation}`,
    };
  }

  /**
   * Pretty-print a decision trace for console output.
   */
  formatTrace(trace: DecisionTrace): string {
    const lines: string[] = [
      "========================================",
      `  Decision Trace: ${trace.agentId}`,
      "========================================",
      `  Input: ${trace.input}`,
      `  Duration: ${trace.totalDurationMs}ms`,
      `  Steps: ${trace.steps.length}`,
      `  Tool Calls: ${trace.toolCallCount}`,
      "----------------------------------------",
    ];

    for (const step of trace.steps) {
      const icon =
        step.type === "reasoning"
          ? "THINK"
          : step.type === "tool_call"
            ? "TOOL "
            : "OUT  ";
      lines.push(`  [${icon}] Step ${step.step}: ${step.content}`);
    }

    lines.push("========================================");
    lines.push(`  Final Output: ${trace.output.slice(0, 200)}`);
    lines.push("========================================");

    return lines.join("\n");
  }
}
