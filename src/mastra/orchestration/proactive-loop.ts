// ============================================
// Chapter 50: Proactive Event-Driven Loop
// File: src/mastra/orchestration/proactive-loop.ts
// ============================================
//
// Background autonomy loop that fires on schedule/triggers without
// human prompting. The agent perceives state, decides if action is
// warranted, then acts — transforming the tool into an autonomous agency.
//
// KEY CONCEPTS:
// 1. Perception — agent evaluates "should I act?" before committing
// 2. Action budget — rate limiting autonomous actions
// 3. Scheduled triggers — interval-based execution
// 4. Audit trail — every autonomous action logged with reasoning

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

// --- Types ---

export interface ProactiveConfig {
  intervalMs: number;
  maxActionsPerHour: number;
  perceptionAgent: Agent;
  actionAgent: Agent;
  contextProvider: () => Promise<string>;
}

export interface PerceptionResult {
  shouldAct: boolean;
  reasoning: string;
  urgency: number;
  suggestedAction?: string;
}

export interface ProactiveAction {
  timestamp: number;
  perception: { shouldAct: boolean; reasoning: string; urgency: number };
  action?: { response: string; actionType: string };
}

// --- Perception schema for structured output ---

const perceptionSchema = z.object({
  shouldAct: z
    .boolean()
    .describe("Whether the agent should take action based on current context"),
  reasoning: z
    .string()
    .describe("Explanation of why action is or is not needed"),
  urgency: z
    .number()
    .min(1)
    .max(10)
    .describe("How urgent is the situation (1=low, 10=critical)"),
  suggestedAction: z
    .string()
    .describe("What action should be taken if shouldAct is true"),
});

/**
 * Autonomous loop that periodically evaluates context and takes
 * action when warranted, within a configurable budget.
 */
export class ProactiveLoop {
  private actionsThisHour = 0;
  private hourResetTimer: ReturnType<typeof setInterval> | null = null;
  private loopTimer: ReturnType<typeof setInterval> | null = null;
  private running = false;
  private actionLog: ProactiveAction[] = [];

  constructor(private config: ProactiveConfig) {}

  /** Start the periodic loop. */
  start(): void {
    if (this.running) return;
    this.running = true;

    console.log(
      `  🔄 Proactive loop started (interval: ${this.config.intervalMs}ms, budget: ${this.config.maxActionsPerHour}/hr)`
    );

    this.loopTimer = setInterval(() => {
      this.tick().catch((err) =>
        console.error("  ❌ Tick error:", err.message)
      );
    }, this.config.intervalMs);

    // Reset hourly action counter
    this.hourResetTimer = setInterval(() => {
      this.actionsThisHour = 0;
    }, 3_600_000);
  }

  /** Stop the loop. */
  stop(): void {
    if (this.loopTimer) clearInterval(this.loopTimer);
    if (this.hourResetTimer) clearInterval(this.hourResetTimer);
    this.running = false;
    console.log("  ⏹️  Proactive loop stopped");
  }

  /** Run a single perception-action cycle. */
  async tick(): Promise<ProactiveAction> {
    // 1. Get current context
    const context = await this.config.contextProvider();

    // 2. Perception: should we act?
    const perceptionPrompt =
      `You are monitoring social media channels for our brand. Evaluate the current situation and decide if any action is needed.\n\n` +
      `Current context:\n${context}\n\n` +
      `Decide: should the team take action right now? Consider urgency, relevance, and potential impact.`;

    const perceptionResult = await this.config.perceptionAgent.generate(
      perceptionPrompt,
      { structuredOutput: { schema: perceptionSchema } }
    );

    const parsed =
      typeof perceptionResult.object === "object" && perceptionResult.object
        ? perceptionResult.object
        : ({} as Record<string, unknown>);

    const perception: PerceptionResult = {
      shouldAct: (parsed as Record<string, unknown>).shouldAct === true,
      reasoning:
        typeof (parsed as Record<string, unknown>).reasoning === "string"
          ? ((parsed as Record<string, unknown>).reasoning as string)
          : "No perception data",
      urgency:
        typeof (parsed as Record<string, unknown>).urgency === "number"
          ? ((parsed as Record<string, unknown>).urgency as number)
          : 1,
      suggestedAction:
        typeof (parsed as Record<string, unknown>).suggestedAction === "string"
          ? ((parsed as Record<string, unknown>).suggestedAction as string)
          : undefined,
    };

    const logEntry: ProactiveAction = {
      timestamp: Date.now(),
      perception: {
        shouldAct: perception.shouldAct,
        reasoning: perception.reasoning,
        urgency: perception.urgency,
      },
    };

    // 3. Skip if no action needed
    if (!perception.shouldAct) {
      this.actionLog.push(logEntry);
      return logEntry;
    }

    // 4. Check budget
    if (this.actionsThisHour >= this.config.maxActionsPerHour) {
      logEntry.perception.reasoning += " [BUDGET EXHAUSTED — action skipped]";
      this.actionLog.push(logEntry);
      return logEntry;
    }

    // 5. Action: execute the suggested action
    const actionPrompt =
      `Based on monitoring, our perception agent identified this situation:\n` +
      `Context: ${context}\n` +
      `Suggested action: ${perception.suggestedAction ?? "Respond appropriately"}\n\n` +
      `Write a concrete social media response or action plan. Be specific and actionable.`;

    const actionResult = await this.config.actionAgent.generate(actionPrompt);
    const responseText =
      typeof actionResult.text === "string"
        ? actionResult.text
        : JSON.stringify(actionResult.text);

    logEntry.action = {
      response: responseText,
      actionType: perception.suggestedAction ?? "general-response",
    };

    this.actionsThisHour++;
    this.actionLog.push(logEntry);

    return logEntry;
  }

  /** Exposed single-tick for demos (runs one cycle without starting interval). */
  async runOnce(): Promise<ProactiveAction> {
    return this.tick();
  }

  /** Return the full action history. */
  getLog(): ProactiveAction[] {
    return [...this.actionLog];
  }
}
