# Chapter 04: Structured Output — Type-Safe Agent Responses

## What You'll Learn

This chapter introduces **structured output** — forcing agents to return validated JSON matching a Zod schema instead of free-form text. This is essential for building reliable applications where you need to process agent responses programmatically.

---

## Core Concepts

### 1. Why Structured Output?

Free-form text is great for conversations. But when you're building a SaaS, you need:
- **Predictable data** — always the same shape, never missing fields
- **Type safety** — TypeScript knows exactly what the response contains
- **Programmatic use** — feed the response into UI components, databases, APIs
- **Validation** — reject responses that don't match the expected schema

### 2. Using `structuredOutput` with `generate()`

```typescript
import { z } from "zod";

const schema = z.object({
  title: z.string(),
  score: z.number().min(1).max(10),
  tags: z.array(z.string()),
});

const response = await agent.generate("Analyze this topic", {
  structuredOutput: { schema },
});

// response.object is typed as { title: string; score: number; tags: string[] }
const data = response.object;
if (data) {
  console.log(data.title);  // TypeScript knows this is a string
  console.log(data.score);  // TypeScript knows this is a number
}
```

### 3. Response Shape with Structured Output

| Property | Type | Description |
|----------|------|-------------|
| `response.object` | `T \| undefined` | The validated, typed structured data |
| `response.text` | `string` | Raw text (the JSON string before parsing) |
| `response.usage` | `Usage` | Token counts |
| `response.steps` | `Step[]` | Execution steps |

`response.object` is `undefined` when:
- The LLM failed to produce valid JSON
- The JSON didn't match the Zod schema
- A timeout or error occurred

### 4. Schema Design Best Practices

```typescript
// Use .describe() on every field — the LLM reads these
const schema = z.object({
  title: z.string().describe("A catchy title for the content"),
  score: z.number().min(1).max(10).describe("Engagement prediction 1-10"),

  // Use enums to constrain values
  tone: z.enum(["casual", "professional", "humorous"]).describe("Content tone"),

  // Use arrays with min/max
  tags: z.array(z.string()).min(3).max(10).describe("Relevant tags"),
});
```

**Tips:**
- `.describe()` every field — the LLM uses descriptions to generate accurate values
- Use `.enum()` for fields with known values
- Use `.min()`/`.max()` to constrain numbers and arrays
- Keep schemas flat when possible (nested objects are harder for LLMs)

### 5. Type Inference with `z.infer`

```typescript
const schema = z.object({ title: z.string(), score: z.number() });

// Extract the TypeScript type from the schema
type MyType = z.infer<typeof schema>;
// Result: { title: string; score: number }

// Use the type in your code
function process(data: MyType) {
  console.log(data.title); // full IntelliSense
}
```

---

## Project Structure (Changes from Chapter 03)

```
src/
├── index.ts                        # ← REWRITTEN: structured output demo
├── schemas/
│   └── content-brief.ts            # ← NEW: ContentBrief Zod schema
├── mastra/
│   ├── index.ts                    # ← UPDATED: registered brief-agent
│   └── agents/
│       ├── ask-agent.ts            # Chapter 01
│       ├── chat-agent.ts           # Chapter 02
│       ├── research-agent.ts       # Chapter 03
│       └── brief-agent.ts          # ← NEW: structured output agent
└── utils/
    ├── stream-printer.ts           # Chapter 02
    └── format-brief.ts             # ← NEW: pretty-print content briefs
```

---

## Key Takeaways

1. **Structured output = typed responses** — `response.object` is fully typed via Zod
2. **Schema descriptions guide the LLM** — `.describe()` every field for better results
3. **Always handle undefined** — `response.object` can be undefined if parsing fails
4. **Reuse schemas** — the `ContentBrief` schema will be used throughout the SaaS
5. **Structured output works with both `generate()` and `stream()`**

---

## Exercises

1. **Add a field**: Add `estimatedReach` (number) to the content brief schema
2. **Nested schemas**: Create a schema with nested `author` object `{ name, role, expertise }`
3. **Stream structured output**: Try `agent.stream()` with `structuredOutput` and use `stream.object`
4. **Multiple schemas**: Create a different schema for each platform (Twitter has character limits, etc.)

---

## What's Next

**Chapter 05: Workflows — Orchestrating Multi-Step AI Pipelines** — Chain multiple agents into deterministic workflows using `createWorkflow()` and `createStep()`. Build a content production pipeline: research -> brief -> draft -> review.
