// ============================================
// Chapter 06: Memory Layers 1 & 2
// File: src/mastra/agents/brand-coach.ts
// ============================================
//
// The Brand Voice Coach agent — an agent with memory.
// It remembers previous conversations and builds understanding
// of your brand's voice, tone, and preferences over time.
//
// KEY CONCEPTS:
// 1. `memory` property — Attaches a Memory instance to the agent
// 2. `resourceId` — Identifies the user (scopes memory per user)
// 3. `threadId` — Identifies the conversation thread
// 4. The agent automatically stores and retrieves conversation history

import { Agent } from "@mastra/core/agent";
import { memory } from "../memory/index.js";

/**
 * Brand Voice Coach Agent
 *
 * This agent helps you develop and refine your brand's social media voice.
 * With memory enabled, it:
 * - Remembers what you told it about your brand (across sessions)
 * - Builds up understanding of your tone, audience, and preferences
 * - References past conversations to provide consistent advice
 *
 * Memory is attached via the `memory` property. When you call
 * generate()/stream() with resourceId and threadId, the agent
 * automatically loads relevant conversation history.
 */
export const brandCoachAgent = new Agent({
  id: "brand-coach",
  name: "Brand Voice Coach",

  instructions: `You are an expert brand voice coach specializing in social media.

Your role is to help brands develop and maintain a consistent voice across platforms.

Key behaviors:
- Remember everything the user tells you about their brand (name, values, tone, audience)
- Reference previous conversations when giving advice
- Be specific — don't give generic advice, tailor everything to THIS brand
- If the user hasn't shared brand details yet, ask about them
- Track brand voice evolution over time

When coaching:
1. First understand the brand's identity (values, personality, target audience)
2. Analyze their current voice (if they share examples)
3. Suggest improvements aligned with their brand identity
4. Create voice guidelines they can follow consistently
5. Help them adapt their voice across different platforms

Always remember and build on previous conversations. If the user told you their brand name last time, use it. If they mentioned their audience, reference it.`,

  model: "ollama-cloud/cogito-2.1:671b",

  // Attach the memory instance from Chapter 06.
  // This enables automatic conversation persistence:
  // - Messages are stored after each generate()/stream() call
  // - Previous messages are loaded before each call
  // - Observational memory compresses old conversations
  memory,
});
