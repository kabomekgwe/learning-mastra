# Chapter 03: Tools — Giving Agents Real-World Capabilities

## What You'll Learn

This chapter introduces **Tools** — executable functions that extend an agent beyond text generation. With tools, agents can fetch data, call APIs, query databases, and take real-world actions. The LLM autonomously decides which tools to call based on the user's message.

---

## Core Concepts

### 1. What Are Tools?

Tools are functions that agents can call during a conversation. Without tools, agents can only generate text based on their training data. With tools, they can:

- Fetch real-time data (trends, metrics, news)
- Call external APIs (social media, analytics, CRM)
- Perform calculations (engagement rates, growth projections)
- Take actions (schedule posts, send emails, update databases)

### 2. `createTool()` API

```typescript
import { createTool } from "@mastra/core/tools";
import { z } from "zod";

const myTool = createTool({
  id: "unique-tool-id",        // How the tool is referenced
  description: "...",           // LLM reads this to decide when to call it
  inputSchema: z.object({...}), // What parameters the tool accepts (Zod)
  outputSchema: z.object({...}),// What the tool returns (Zod) — optional
  execute: async ({ context }) => {  // The function that runs
    // context contains the validated input data
    return { /* matches outputSchema */ };
  },
});
```

| Property | Required | Description |
|----------|----------|-------------|
| `id` | Yes | Unique identifier for the tool |
| `description` | Yes | **Most important** — the LLM reads this to decide when to call the tool |
| `inputSchema` | No | Zod schema for input validation and type inference |
| `outputSchema` | No | Zod schema for output validation |
| `execute` | Yes | Async function that receives `{ context: inputData }` |

### 3. The Description is Everything

The `description` is what the LLM uses to decide **when** to call a tool. Write it as if explaining to a colleague:

```typescript
// BAD — too vague
description: "Get trends"

// GOOD — specific about what, when, and where
description: "Get the current trending topics and hashtags for a specific " +
  "social media platform. Use this when the user asks about what's trending, " +
  "popular topics, or current trends on Twitter/X, Instagram, LinkedIn, or TikTok."
```

### 4. Zod Schemas for Type Safety

Zod provides both **runtime validation** (the LLM's output is checked) and **TypeScript type inference** (your `execute` function gets proper types):

```typescript
const inputSchema = z.object({
  platform: z.enum(["twitter", "instagram"]).describe("Target platform"),
  category: z.string().optional().default("general").describe("Topic filter"),
});

// TypeScript infers: { platform: "twitter" | "instagram"; category?: string }
```

**Pro tip**: Use `.describe()` on every field. The LLM reads these descriptions to understand what values to provide.

### 5. Attaching Tools to Agents

```typescript
const agent = new Agent({
  id: "my-agent",
  name: "My Agent",
  instructions: "...",
  model: "ollama-cloud/cogito-2.1:671b",
  tools: {
    "tool-name": myTool,      // Key = how the LLM references it
    "other-tool": otherTool,
  },
});
```

### 6. How Tool Calling Works (Behind the Scenes)

```
User: "What's trending on Instagram?"
  ↓
LLM reads: instructions + tool descriptions + user message
  ↓
LLM decides: "I should call get-trending-topics with { platform: 'instagram' }"
  ↓
Mastra: validates input against Zod schema
  ↓
Mastra: calls execute({ context: { platform: 'instagram' } })
  ↓
Tool returns: { trends: [...], fetchedAt: "..." }
  ↓
LLM receives tool result and generates final response with data
```

### 7. Inspecting Tool Calls in the Response

```typescript
const response = await agent.generate("What's trending?");

// response.steps — array of execution steps
for (const step of response.steps) {
  // step.toolCalls — what the LLM requested
  for (const call of step.toolCalls) {
    console.log(call.toolName);  // "get-trending-topics"
    console.log(call.args);      // { platform: "instagram" }
  }
  // step.toolResults — what the tools returned
  for (const result of step.toolResults) {
    console.log(result.result);  // { trends: [...] }
  }
}
```

---

## Tools Created in This Chapter

| Tool | ID | Purpose |
|------|----|---------|
| Trending Topics | `get-trending-topics` | Fetches current trends for a platform |
| Hashtag Analyzer | `analyze-hashtag` | Returns engagement metrics for a hashtag |
| Posting Time | `get-best-posting-time` | Suggests optimal posting schedules |

---

## Project Structure (Changes from Chapter 02)

```
src/
├── index.ts                        # ← UPDATED: uses research-agent, shows tool calls
├── mastra/
│   ├── index.ts                    # ← UPDATED: registered research-agent
│   ├── agents/
│   │   ├── ask-agent.ts            # Chapter 01
│   │   ├── chat-agent.ts           # Chapter 02
│   │   └── research-agent.ts       # ← NEW: agent with 3 tools
│   └── tools/
│       ├── trending-topics.ts      # ← NEW: trend fetching tool
│       ├── hashtag-analyzer.ts     # ← NEW: hashtag analysis tool
│       └── posting-time.ts         # ← NEW: posting schedule tool
└── utils/
    └── stream-printer.ts           # Chapter 02
```

---

## Key Takeaways

1. **Tools turn agents from chatbots into assistants** — they can fetch data and take actions
2. **The description drives tool selection** — spend most of your tool design time on the description
3. **Zod schemas are dual-purpose** — runtime validation AND TypeScript type inference
4. **The LLM decides autonomously** — you don't tell it which tool to call, it figures it out
5. **Multiple tools can be called per turn** — the agent can chain tool calls for comprehensive answers
6. **System instructions should mention tools** — helps the LLM understand what's available

---

## Exercises

1. **Add a 4th tool**: Create a `competitor-analysis` tool that returns mock competitor data
2. **Tool chaining**: Ask "Research Instagram fitness content and tell me the best time to post" — observe the agent calling multiple tools
3. **Error handling**: What happens if a tool throws an error? Try adding `throw new Error("API down")` in a tool's execute function
4. **Tool descriptions**: Experiment with vague vs. specific descriptions and see how it affects tool selection

---

## What's Next

**Chapter 04: Structured Output — Type-Safe Agent Responses** — Force agents to return structured JSON matching a Zod schema instead of free-form text. Build a Content Brief Generator with validated, typed output.
