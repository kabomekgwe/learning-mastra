# Chapter 02: Streaming Responses and Conversation UX

## What You'll Learn

This chapter introduces **streaming** — the ability to display agent responses token-by-token in real-time instead of waiting for the complete response. You'll also build a **multi-turn conversation loop** that maintains message history across turns.

---

## Core Concepts

### 1. `generate()` vs `stream()`

Mastra agents have two primary methods for getting responses:

| Method | Behavior | Use Case |
|--------|----------|----------|
| `generate()` | Waits for complete response, returns all at once | Background processing, batch jobs, testing |
| `stream()` | Returns immediately with a stream object, yields tokens in real-time | User-facing chat, live previews, interactive UX |

```typescript
// generate() — waits for everything
const response = await agent.generate("Hello");
console.log(response.text); // Full response at once

// stream() — real-time tokens
const stream = await agent.stream("Hello");
for await (const chunk of stream.textStream) {
  process.stdout.write(chunk); // Chunk by chunk
}
```

### 2. The Stream Object

`agent.stream()` returns an object with several properties:

| Property | Type | Description |
|----------|------|-------------|
| `textStream` | `AsyncIterable<string>` | Yields text chunks in real-time |
| `toolCalls` | `Promise<ToolCall[]>` | Resolves when tool calls complete (Ch03) |
| `toolResults` | `Promise<ToolResult[]>` | Resolves with tool outputs (Ch03) |
| `steps` | `Promise<Step[]>` | Resolves with reasoning steps |
| `usage` | `Promise<Usage>` | Resolves with token counts AFTER stream completes |

**Important**: `usage` is a Promise, not a value. You must `await` it, and it only resolves after the textStream is fully consumed.

### 3. Message History

Multi-turn conversations require passing the full message history to `stream()`:

```typescript
const messages = [
  { role: "user", content: "I run a fitness brand" },
  { role: "assistant", content: "Great! What platforms..." },
  { role: "user", content: "Mainly Instagram" },
];

// Pass the full history — the agent sees the entire conversation
const stream = await agent.stream({ messages });
```

**Message roles:**
| Role | Meaning |
|------|---------|
| `"user"` | Message from the human |
| `"assistant"` | Message from the agent |
| `"system"` | System-level instruction (rarely used directly — instructions handle this) |

### 4. Async Iterables

`textStream` is an **async iterable** — consumed with `for await...of`:

```typescript
for await (const chunk of stream.textStream) {
  // Each chunk is a string fragment
  // Could be a word, part of a word, or multiple words
  process.stdout.write(chunk);
}
```

**Why `process.stdout.write()` instead of `console.log()`?**
- `console.log()` adds a newline after each call
- `process.stdout.write()` does not — so chunks appear on the same line
- This creates the "typing" effect users expect from chat interfaces

### 5. Token Usage Tracking

Tracking token usage helps you:
- Estimate costs (Ollama Cloud charges per token)
- Optimize prompts (shorter prompts = fewer input tokens)
- Detect context window limits (models have max token limits)

```typescript
const usage = await stream.usage;
// { inputTokens: 150, outputTokens: 200, totalTokens: 350 }
```

---

## Project Structure (Changes from Chapter 01)

```
src/
├── index.ts                        # ← REWRITTEN: multi-turn chat loop
├── mastra/
│   ├── index.ts                    # ← UPDATED: registered chat-agent
│   └── agents/
│       ├── ask-agent.ts            # Chapter 01 (unchanged)
│       └── chat-agent.ts           # ← NEW: conversational agent
└── utils/
    └── stream-printer.ts           # ← NEW: stream consumption utility
```

---

## How to Run

```bash
npm run dev
```

Type your messages and press Enter. The agent streams its response in real-time. Type `exit` to quit and see the session summary.

---

## Key Takeaways

1. **`stream()` is for UX** — Use it whenever a human is watching the output
2. **Message history is explicit** — You manage the array, Mastra doesn't store it (yet — Chapter 06)
3. **Usage is a Promise** — It resolves only after the stream is fully consumed
4. **Async iterables are the pattern** — `for await...of` is how you consume streams in JS/TS
5. **Token tracking is essential** — Especially when you'll add costs in production (Chapter 14)

---

## Exercises

1. **Token budgeting**: Add a max token limit — stop the conversation if total tokens exceed 5,000
2. **Conversation export**: Save the message history to a JSON file when the user exits
3. **Agent switching**: Let the user type `/agent ask` to switch to the ask-agent mid-conversation
4. **Typing indicator**: Add a "thinking..." message while waiting for the first token

---

## What's Next

**Chapter 03: Tools — Giving Agents Real-World Capabilities** — Learn `createTool()` with Zod schemas, build tools for trending topics, hashtag analysis, and posting schedules, and watch the agent autonomously decide which tools to call.
