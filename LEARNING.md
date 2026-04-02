# Chapter 06: Memory Layers 1 & 2 — Message History and Observational Memory

## What You'll Learn

This chapter introduces Mastra's **memory system** — giving agents the ability to remember conversations across sessions. You'll implement the first two of Mastra's four memory layers.

---

## Core Concepts

### 1. Mastra's 4-Layer Memory Architecture

| Layer | Name | Purpose | Chapter |
|-------|------|---------|---------|
| 1 | **Message History** | Stores messages within threads | This chapter |
| 2 | **Observational Memory** | Compresses old conversations into observations | This chapter |
| 3 | **Working Memory** | Persistent structured data (preferences, profiles) | Chapter 07 |
| 4 | **Semantic Recall** | Meaning-based retrieval of past messages | Chapter 07 |

### 2. Resource and Thread Model

Memory is organized around two identifiers:

```
Resource (user-123)
  ├── Thread (thread-abc) — "Instagram strategy discussion"
  │   ├── Message 1: user says "My brand is called FitPro"
  │   ├── Message 2: assistant responds with brand advice
  │   └── Message 3: user asks about Instagram
  ├── Thread (thread-def) — "TikTok content planning"
  │   └── ...
  └── Working Memory — { brandName: "FitPro", tone: "casual" }
```

- **resourceId**: Identifies the user. All threads for a resource share user-level memory.
- **threadId**: Identifies a conversation. Message history is per-thread.

### 3. Setting Up Memory

```typescript
import { Memory } from "@mastra/memory";
import { LibSQLStore } from "@mastra/libsql";

const memory = new Memory({
  storage: new LibSQLStore({ url: "file:./data/mastra.db" }),
  options: {
    lastMessages: 20,           // Layer 1: keep last 20 messages
    observationalMemory: true,  // Layer 2: auto-compress old conversations
  },
});
```

### 4. Attaching Memory to an Agent

```typescript
const agent = new Agent({
  id: "my-agent",
  name: "My Agent",
  instructions: "...",
  model: "ollama-cloud/cogito-2.1:671b",
  memory,  // Attach the memory instance
});
```

### 5. Using Memory in Conversations

```typescript
// Pass memory option with resource and thread to identify the conversation
const stream = await agent.stream(
  [{ role: "user", content: "Hello!" }],
  {
    memory: {
      resource: "user-123",      // User ID
      thread: "thread-abc",      // Conversation ID
    },
  }
);
```

Mastra automatically:
1. Loads the last N messages from this thread
2. Loads observations for this resource
3. Includes them in the LLM context
4. Stores the new messages after the response

### 6. Layer 1: Message History

- Stores every user message and agent reply
- `lastMessages: 20` means the 20 most recent messages are included in context
- Older messages are stored but not sent to the LLM (saves tokens)
- Set to `false` to include all messages (risky for long conversations)

### 7. Layer 2: Observational Memory

When enabled:
1. A background observer agent monitors conversation length
2. At ~30,000 tokens, it compresses old messages into observations
3. Observations are dense summaries (e.g., "User prefers casual tone on Instagram")
4. Observations persist even when old messages are pruned
5. Provides long-term recall without consuming the full context window

---

## Project Structure (Changes from Chapter 05)

```
src/
├── index.ts                        # ← REWRITTEN: memory-enabled chat
├── mastra/
│   ├── index.ts                    # ← UPDATED: registered brand-coach
│   ├── agents/
│   │   └── brand-coach.ts          # ← NEW: agent with memory attached
│   ├── memory/
│   │   └── index.ts                # ← NEW: Memory + LibSQLStore config
│   ├── tools/                      # Chapter 03
│   └── workflows/                  # Chapter 05
├── data/
│   └── mastra.db                   # ← AUTO-CREATED: SQLite database
├── schemas/                        # Chapter 04
└── utils/                          # Chapters 02, 04
```

---

## Key Takeaways

1. **Memory makes agents stateful** — they remember across sessions
2. **resourceId = user, threadId = conversation** — two-level scoping
3. **lastMessages controls context** — balance between recall and token usage
4. **Observational memory compresses automatically** — long-term recall without token waste
5. **Storage is pluggable** — LibSQLStore now, PostgreSQL in Chapter 17

---

## Exercises

1. **New thread, same resource**: Start a new thread ID and notice the agent doesn't remember the previous conversation (thread-scoped message history)
2. **Token tracking**: Monitor how token usage changes as the conversation grows
3. **Multiple users**: Use different resourceIds and verify conversations are isolated
4. **Persistence test**: Chat, exit, re-run — verify the agent remembers

---

## What's Next

**Chapter 07: Memory Layers 3 & 4 — Working Memory and Semantic Recall** — Add structured persistent data (brand profiles) and meaning-based search across conversations.
