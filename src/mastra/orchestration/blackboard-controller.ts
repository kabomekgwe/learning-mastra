// ============================================
// Chapter 49: Blackboard - Shared Agent Workspace
// File: src/mastra/orchestration/blackboard-controller.ts
// ============================================
//
// Controller that watches the blackboard and dispatches agents
// when entries matching configured rules appear. Enables reactive,
// emergent multi-agent workflows without hard-coded sequencing.

import { Agent } from "@mastra/core/agent";
import {
  Blackboard,
  BlackboardEntry,
  BlackboardListener,
} from "./blackboard.js";

// --- Types ---

interface BlackboardRule {
  category: string;
  agentId: string;
  promptTemplate: string;
}

/**
 * Watches the blackboard for new entries and dispatches agents
 * according to configured rules.
 */
export class BlackboardController {
  private rules: BlackboardRule[] = [];
  private subscriptions: Array<{ category: string; listener: BlackboardListener }> = [];
  private running = false;

  constructor(
    private blackboard: Blackboard,
    private agentMap: Record<string, Agent>
  ) {}

  /** Register a rule: when `category` appears, invoke `agentId` with the prompt template. */
  addRule(
    category: string,
    agentId: string,
    promptTemplate: string
  ): void {
    this.rules.push({ category, agentId, promptTemplate });
  }

  /** Subscribe to all rule categories on the blackboard. */
  start(): void {
    if (this.running) return;
    this.running = true;

    for (const rule of this.rules) {
      const listener: BlackboardListener = (entry) => {
        this.processEntry(entry, rule).catch((err) => {
          console.error(`  ❌ Controller error for rule ${rule.agentId}:`, err.message);
        });
      };
      this.blackboard.subscribe(rule.category, listener);
      this.subscriptions.push({ category: rule.category, listener });
    }
  }

  /** Clear subscriptions. */
  stop(): void {
    this.subscriptions = [];
    this.running = false;
  }

  /** Process a single entry through a rule: call the agent, write the response back. */
  async processEntry(
    entry: BlackboardEntry,
    rule: BlackboardRule
  ): Promise<BlackboardEntry | null> {
    const agent = this.agentMap[rule.agentId];
    if (!agent) {
      console.error(`  ❌ No agent found for id: ${rule.agentId}`);
      return null;
    }

    // Build prompt by injecting the entry data into the template
    const prompt = rule.promptTemplate
      .replace("{{data}}", entry.data)
      .replace("{{category}}", entry.category)
      .replace("{{agentId}}", entry.agentId);

    // Add blackboard context so the agent knows the full state
    const context = this.blackboard.summary();
    const fullPrompt = `${prompt}\n\nCurrent blackboard state:\n${context}`;

    const result = await agent.generate(fullPrompt);
    const responseText =
      typeof result.text === "string" ? result.text : JSON.stringify(result.text);

    // Determine the response category based on the agent's role
    const responseCategory = this.inferResponseCategory(rule.agentId);

    const responseEntry = this.blackboard.write({
      agentId: rule.agentId,
      category: responseCategory,
      data: responseText,
      metadata: { triggeredBy: entry.id, sourceCategory: entry.category },
    });

    return responseEntry;
  }

  /** Map agent IDs to likely output categories. */
  private inferResponseCategory(
    agentId: string
  ): "trend" | "content" | "review" | "schedule" | "insight" | "alert" {
    if (agentId.includes("review")) return "review";
    if (agentId.includes("trend") || agentId.includes("monitor")) return "trend";
    if (agentId.includes("schedule")) return "schedule";
    if (agentId.includes("insight") || agentId.includes("analyst")) return "insight";
    return "content";
  }
}
