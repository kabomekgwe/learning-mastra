// ============================================
// Chapter 07: Memory Layers 3 & 4 (Updated from Chapter 06)
// File: src/mastra/memory/index.ts
// ============================================
//
// Now configures all 4 memory layers:
//
// LAYER 1: Message History — stores messages in threads (Ch06)
// LAYER 2: Observational Memory — compresses old conversations (Ch06)
// LAYER 3: Working Memory — persistent structured data (NEW in Ch07)
// LAYER 4: Semantic Recall — meaning-based message retrieval (NEW in Ch07)
//
// Working Memory stores a brand profile schema that persists across threads.
// Semantic Recall enables searching past messages by meaning, not just recency.

import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";

/**
 * Memory instance with all 4 layers enabled.
 *
 * - Layer 1: Message History (last 20 messages per thread)
 * - Layer 2: Observational Memory (auto-compress old conversations)
 * - Layer 3: Working Memory (persistent brand profile data)
 * - Layer 4: Semantic Recall (search past messages by meaning)
 */
export const memory = new Memory({
  storage: new LibSQLStore({
    id: "memory-store",
    url: "file:./data/mastra.db",
  }),

  options: {
    // LAYER 1: Message History (unchanged from Ch06)
    lastMessages: 20,

    // LAYER 2: Observational Memory (unchanged from Ch06)
    observationalMemory: true,

    // LAYER 3: Working Memory
    //
    // Working memory stores structured data that persists across ALL threads
    // for a given resource. Unlike message history (per-thread), working memory
    // is resource-scoped — the brand profile is available in every conversation.
    //
    // How it works:
    // 1. Define a template (instructions for the agent on what to store)
    // 2. The agent gets a special tool: `update-working-memory`
    // 3. When the user shares brand info, the agent calls the tool to save it
    // 4. On next conversation, the stored data is loaded into context
    //
    // The template is a string with instructions — NOT a Zod schema.
    // The agent stores data as a structured markdown/text block.
    workingMemory: {
      enabled: true,
      // Template tells the agent WHAT to remember in working memory.
      // The agent sees this and knows what data to extract from conversations.
      template: `# Brand Profile
## Brand Information
- Brand Name: [not set]
- Industry: [not set]
- Target Audience: [not set]

## Voice & Tone
- Primary Tone: [not set]
- Brand Values: [not set]
- Topics to Avoid: [not set]

## Social Media
- Active Platforms: [not set]
- Preferred Hashtags: [not set]
- Content Pillars: [not set]

## Competitive Landscape
- Key Competitors: [not set]`,
    },

    // LAYER 4: Semantic Recall
    //
    // Enables searching past messages by MEANING rather than just recency.
    // When the user asks "What did we discuss about Instagram?", the agent
    // can search across all threads for semantically relevant messages.
    //
    // How it works:
    // 1. Messages are embedded as vectors (using the agent's model)
    // 2. When the agent needs context, it searches by semantic similarity
    // 3. Relevant messages from ANY thread are injected into context
    //
    // This is different from message history (which is per-thread and by recency).
    // Semantic recall crosses thread boundaries and finds by meaning.
    semanticRecall: {
      // Number of semantically similar messages to retrieve
      topK: 5,
      // Search scope: "resource" searches across all threads for this user
      // "thread" would only search within the current thread
      messageRange: {
        before: 2,
        after: 2,
      },
    },
  },
});
