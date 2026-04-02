// ============================================
// Chapter 68: Ambient Agents - Always-On Event Architecture
// File: src/mastra/orchestration/ambient-agent.ts
// ============================================
//
// Persistent daemon agents that listen to event streams and act
// autonomously — the paradigm shift from request-response to
// event-driven agency.
//
// KEY CONCEPTS:
// 1. Event sources — webhooks, RSS, API polling, metric streams
// 2. Event filtering — only process relevant events
// 3. Action pipeline — perceive → evaluate → decide → act
// 4. Rate governance — prevent runaway autonomous actions

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface AmbientEvent {
  id: string;
  source: string; // "webhook:instagram", "poll:twitter", "metric:engagement"
  type: string; // "mention", "trend", "drop", "competitor"
  data: string;
  timestamp: number;
  metadata?: Record<string, string>;
}

export interface EventSource {
  name: string;
  type: "webhook" | "poll" | "metric";
  pollIntervalMs?: number;
  pollFn?: () => Promise<AmbientEvent[]>;
}

export interface AmbientConfig {
  sources: EventSource[];
  agent: Agent;
  maxActionsPerHour: number;
  evaluationThreshold: number; // 0-1, minimum urgency to act
}

export interface AmbientActionLog {
  event: AmbientEvent;
  evaluation: { shouldAct: boolean; urgency: number; reasoning: string };
  action?: string;
  timestamp: number;
}

const evaluationSchema = z.object({
  shouldAct: z.boolean(),
  urgency: z.number().min(1).max(10),
  reasoning: z.string(),
  suggestedAction: z.string(),
});

export class AmbientAgent {
  private config: AmbientConfig;
  private running = false;
  private actionLog: AmbientActionLog[] = [];
  private actionsThisHour = 0;
  private timers: ReturnType<typeof setInterval>[] = [];

  constructor(config: AmbientConfig) {
    this.config = config;
  }

  /** Start polling all configured event sources. */
  start(): void {
    this.running = true;

    for (const source of this.config.sources) {
      if (source.type === "poll" && source.pollFn && source.pollIntervalMs) {
        const timer = setInterval(async () => {
          if (!this.running) return;
          const events = await source.pollFn!();
          for (const event of events) {
            await this.ingestEvent(event);
          }
        }, source.pollIntervalMs);
        this.timers.push(timer);
      }
    }
  }

  /** Stop all polling. */
  stop(): void {
    this.running = false;
    for (const timer of this.timers) {
      clearInterval(timer);
    }
    this.timers = [];
  }

  /** Evaluate a single event and optionally take action. */
  async ingestEvent(event: AmbientEvent): Promise<void> {
    const evalPrompt =
      `You are an ambient monitoring agent for a social media brand. ` +
      `Evaluate this event and decide if action is needed.\n\n` +
      `Event source: ${event.source}\n` +
      `Event type: ${event.type}\n` +
      `Event data: ${event.data}\n\n` +
      `Rate urgency 1-10. Only recommend action for truly important events. ` +
      `Low-value mentions or minor fluctuations should score low.`;

    const evalResult = await this.config.agent.generate(evalPrompt, {
      structuredOutput: { schema: evaluationSchema },
    });

    const evaluation = evalResult.object as z.infer<typeof evaluationSchema>;
    const normalizedUrgency = evaluation.urgency / 10;

    const logEntry: AmbientActionLog = {
      event,
      evaluation: {
        shouldAct: evaluation.shouldAct && normalizedUrgency >= this.config.evaluationThreshold,
        urgency: evaluation.urgency,
        reasoning: evaluation.reasoning,
      },
      timestamp: Date.now(),
    };

    if (!evaluation.shouldAct || normalizedUrgency < this.config.evaluationThreshold) {
      this.actionLog.push(logEntry);
      return;
    }

    if (this.actionsThisHour >= this.config.maxActionsPerHour) {
      logEntry.evaluation.reasoning += " [ACTION BUDGET EXHAUSTED]";
      logEntry.evaluation.shouldAct = false;
      this.actionLog.push(logEntry);
      return;
    }

    const actionResult = await this.config.agent.generate(
      `Execute this action for our social media brand:\n${evaluation.suggestedAction}\n\n` +
        `Context: ${event.data}`,
    );

    logEntry.action = actionResult.text;
    this.actionsThisHour++;
    this.actionLog.push(logEntry);
  }

  /** Run a batch of events for demo/testing without real polling. */
  async simulateEventStream(events: AmbientEvent[]): Promise<AmbientActionLog[]> {
    this.actionsThisHour = 0;
    const startIndex = this.actionLog.length;

    for (const event of events) {
      await this.ingestEvent(event);
    }

    return this.actionLog.slice(startIndex);
  }

  /** Get the full action log. */
  getLog(): AmbientActionLog[] {
    return [...this.actionLog];
  }
}
