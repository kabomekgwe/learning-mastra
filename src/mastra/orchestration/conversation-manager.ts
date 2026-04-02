// ============================================
// Chapter 88: Long Conversation Manager
// File: src/mastra/orchestration/conversation-manager.ts
// ============================================
//
// Handle 100+ turn conversations without quality degradation.
// Sliding window + summarization keeps context fresh.
//
// KEY CONCEPTS:
// 1. Sliding window — keep last N messages in full
// 2. Summary buffer — compress older messages into a running summary
// 3. Key fact extraction — preserve critical information regardless of age
// 4. Context assembly — combine window + summary + facts for each turn

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

export interface ConversationState {
  messages: Message[];
  summary: string;
  keyFacts: string[];
  totalTurns: number;
}

export interface AssembledContext {
  systemContext: string; // summary + key facts
  recentMessages: Message[];
  totalTokensEstimate: number;
}

/** Rough token estimate: ~4 chars per token. */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

const compressionSchema = z.object({
  summary: z.string(),
  keyFacts: z.array(z.string()),
});

export class ConversationManager {
  private state: ConversationState = {
    messages: [],
    summary: "",
    keyFacts: [],
    totalTurns: 0,
  };

  private windowSize: number;
  private maxKeyFacts: number;

  constructor(opts?: { windowSize?: number; maxKeyFacts?: number }) {
    this.windowSize = opts?.windowSize ?? 10;
    this.maxKeyFacts = opts?.maxKeyFacts ?? 20;
  }

  /** Add a message to the conversation. */
  addMessage(role: "user" | "assistant", content: string): void {
    this.state.messages.push({ role, content, timestamp: Date.now() });
    this.state.totalTurns++;
  }

  /** Compress older messages into summary + key facts using an agent. */
  async compress(agent: Agent): Promise<void> {
    if (this.state.messages.length <= this.windowSize) return;

    // Messages outside the recent window
    const oldMessages = this.state.messages.slice(
      0,
      this.state.messages.length - this.windowSize
    );
    const recentMessages = this.state.messages.slice(
      this.state.messages.length - this.windowSize
    );

    const oldText = oldMessages
      .map((m) => `${m.role}: ${m.content}`)
      .join("\n");

    const existingSummary = this.state.summary
      ? `Previous summary: ${this.state.summary}\n\n`
      : "";

    const prompt = `${existingSummary}Here is a conversation to summarize:\n\n${oldText}\n\nProvide a concise summary and extract key facts (names, decisions, numbers, preferences mentioned).`;

    const response = await agent.generate(prompt, {
      structuredOutput: { schema: compressionSchema },
    });

    const compressed = response.object as z.infer<typeof compressionSchema> | undefined;
    if (compressed) {
      this.state.summary = compressed.summary;

      // Merge and dedupe key facts, cap at max
      const allFacts = [...this.state.keyFacts, ...compressed.keyFacts];
      const unique = [...new Set(allFacts)];
      this.state.keyFacts = unique.slice(0, this.maxKeyFacts);
    }

    // Keep only the recent window
    this.state.messages = recentMessages;
  }

  /** Assemble context for the next agent call. */
  assembleContext(): AssembledContext {
    const parts: string[] = [];

    if (this.state.summary) {
      parts.push(`[Conversation Summary]\n${this.state.summary}`);
    }

    if (this.state.keyFacts.length > 0) {
      parts.push(
        `[Key Facts]\n${this.state.keyFacts.map((f) => `- ${f}`).join("\n")}`
      );
    }

    const systemContext = parts.join("\n\n");
    const recentMessages = this.state.messages.slice(-this.windowSize);

    const totalText =
      systemContext + recentMessages.map((m) => m.content).join(" ");

    return {
      systemContext,
      recentMessages,
      totalTokensEstimate: estimateTokens(totalText),
    };
  }

  /** Return a copy of the current state. */
  getState(): ConversationState {
    return { ...this.state, messages: [...this.state.messages] };
  }

  /** Return total turn count. */
  getTurnCount(): number {
    return this.state.totalTurns;
  }
}
