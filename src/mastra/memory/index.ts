// ============================================
// Chapter 06: Memory Layers 1 & 2
// File: src/mastra/memory/index.ts
// ============================================
//
// This file configures Mastra's memory system with two layers:
//
// LAYER 1: Message History
//   - Stores user messages and agent replies within threads
//   - Uses `resourceId` (user ID) and `threadId` (conversation ID)
//   - `lastMessages` controls how many recent messages to include in context
//
// LAYER 2: Observational Memory
//   - Background process that compresses old conversations into dense observations
//   - Automatically activates at ~30,000 tokens of history
//   - Maintains long-term recall without manual configuration
//
// Storage is via LibSQLStore (SQLite) — lightweight, file-based, no server needed.
// In Chapter 17, we'll migrate to PostgreSQL for production.

import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";

/**
 * Memory instance with Layers 1 & 2 enabled.
 *
 * - Layer 1 (Message History): Keeps the last 20 messages per thread
 * - Layer 2 (Observational Memory): Auto-compresses old conversations
 *
 * Storage uses LibSQLStore with a local SQLite file.
 * The file is created automatically on first use.
 */
export const memory = new Memory({
  // Storage backend — LibSQLStore wraps SQLite via libsql.
  // The `url` uses "file:" protocol for local file-based storage.
  // Data persists across process restarts.
  storage: new LibSQLStore({
    id: "memory-store",
    url: "file:./data/mastra.db",
  }),

  options: {
    // LAYER 1: Message History Configuration
    //
    // `lastMessages` controls how many recent messages from the thread
    // are included in the LLM's context window when calling generate()/stream().
    //
    // Why limit it?
    // - LLMs have finite context windows (4K-128K tokens)
    // - Old messages may not be relevant to current conversation
    // - Fewer messages = faster responses and lower costs
    //
    // Set to `false` to include ALL messages (careful with long conversations).
    lastMessages: 20,

    // LAYER 2: Observational Memory
    //
    // When enabled, a background agent periodically reviews conversation history
    // and compresses it into "observations" — dense summaries of what happened.
    //
    // How it works:
    // 1. After ~30,000 tokens accumulate in a thread
    // 2. An observer agent reads the messages
    // 3. It creates compressed observations (e.g., "User prefers casual tone")
    // 4. Old messages can be pruned while observations persist
    //
    // Set to `true` for defaults, or pass an object for custom config.
    observationalMemory: true,
  },
});
