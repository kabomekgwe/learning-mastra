# Chapter 05: Workflows — Orchestrating Multi-Step AI Pipelines

## What You'll Learn

This chapter introduces **Workflows** — deterministic, multi-step pipelines that chain operations in a defined order. Unlike agents that reason freely, workflows follow a fixed path you design upfront.

---

## Core Concepts

### 1. Workflow vs Agent

| Aspect | Agent | Workflow |
|--------|-------|---------|
| Decision-making | LLM decides what to do | You define the steps |
| Path | Open-ended, unpredictable | Fixed, deterministic |
| Use when | Problem requires reasoning | Steps are known upfront |
| Control | Agent has autonomy | You have full control |
| Example | "Research and write about X" | "Step 1: fetch data, Step 2: transform, Step 3: validate" |

### 2. `createStep()` — Building Blocks

```typescript
import { createStep } from "@mastra/core/workflows";
import { z } from "zod";

const myStep = createStep({
  id: "step-id",
  inputSchema: z.object({ ... }),   // What this step receives
  outputSchema: z.object({ ... }),  // What this step produces
  execute: async ({ inputData, state, setState }) => {
    // Do work, return data matching outputSchema
    return { ... };
  },
});
```

**Execute function parameters:**
| Parameter | Description |
|-----------|-------------|
| `inputData` | Validated data matching `inputSchema` |
| `state` | Current workflow state (shared across steps) |
| `setState` | Function to update workflow state |
| `requestContext` | User-provided context values |

### 3. `createWorkflow()` — Composing Steps

```typescript
import { createWorkflow } from "@mastra/core/workflows";

const myWorkflow = createWorkflow({
  id: "my-workflow",
  inputSchema: z.object({ ... }),   // Workflow input
  outputSchema: z.object({ ... }),  // Final output
})
  .then(step1)    // Step 1
  .then(step2)    // Step 2 receives step1's output
  .then(step3)    // Step 3 receives step2's output
  .commit();      // Finalize
```

### 4. Data Flow

Data flows through steps via `inputSchema`/`outputSchema` matching:

```
Workflow Input → Step 1 Output → Step 2 Input → Step 2 Output → ...
```

Each step's `outputSchema` must be compatible with the next step's `inputSchema`.

### 5. Execution

```typescript
// Register in Mastra
const mastra = new Mastra({ workflows: { myWorkflow } });

// Get and execute
const workflow = mastra.getWorkflow("my-workflow");
const run = await workflow.createRun();
const result = await run.start({ inputData: { ... } });

// Check result
if (result.status === "success") {
  console.log(result.result);  // Typed output
}
```

### 6. Result Statuses

| Status | Meaning | Available Data |
|--------|---------|---------------|
| `success` | All steps completed | `result`, `steps`, `state` |
| `failed` | A step threw an error | `error`, `steps` |
| `suspended` | Waiting for human input (Ch12) | `suspendPayload`, `suspended` |
| `tripwire` | Blocked by guardrail (Ch13) | `tripwire` |
| `paused` | Manually paused | `steps` |

### 7. Composition Methods (Preview)

| Method | Description | Chapter |
|--------|-------------|---------|
| `.then()` | Sequential chaining | This chapter |
| `.parallel()` | Run steps concurrently | Chapter 15 |
| `.branch()` | Conditional routing | Chapter 15 |
| `.dowhile()` | Repeat while condition true | Chapter 15 |
| `.dountil()` | Repeat until condition true | Chapter 15 |
| `.foreach()` | Iterate over arrays | Chapter 15 |

---

## The Content Pipeline

```
Input: { platform: "instagram", topic: "AI fitness" }
  │
  ▼
┌─────────────┐     ┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│  Research    │ ──▶ │  Brief      │ ──▶ │  Draft      │ ──▶ │  Review     │
│  Step        │     │  Step       │     │  Step       │     │  Step       │
│             │     │             │     │             │     │             │
│ trends,     │     │ title,      │     │ draft text, │     │ score,      │
│ hashtags,   │     │ hook,       │     │ word count  │     │ feedback,   │
│ insights    │     │ key points  │     │             │     │ approved    │
└─────────────┘     └─────────────┘     └─────────────┘     └─────────────┘
```

---

## Project Structure (Changes from Chapter 04)

```
src/
├── index.ts                             # ← REWRITTEN: workflow execution demo
├── mastra/
│   ├── index.ts                         # ← UPDATED: registered workflow
│   ├── agents/                          # Chapters 01-04
│   ├── tools/                           # Chapter 03
│   └── workflows/
│       ├── content-pipeline.ts          # ← NEW: 4-step workflow definition
│       └── steps/
│           ├── research-step.ts         # ← NEW: trend research step
│           ├── brief-step.ts            # ← NEW: content brief generation
│           ├── draft-step.ts            # ← NEW: content drafting
│           └── review-step.ts           # ← NEW: quality review & scoring
├── schemas/                             # Chapter 04
└── utils/                               # Chapters 02, 04
```

---

## Key Takeaways

1. **Workflows are for deterministic pipelines** — use them when you know the steps
2. **Steps are composable** — small, focused units chained with `.then()`
3. **Data flows through schemas** — output of one step = input of next
4. **`.commit()` finalizes** — no more changes after committing
5. **Results are discriminated unions** — always check `result.status`
6. **This pipeline is the SaaS backbone** — every content generation feature builds on this

---

## Exercises

1. **Add a step**: Insert a "keyword extraction" step between Research and Brief
2. **Error handling**: Make the draft step throw an error and observe `result.status === 'failed'`
3. **State management**: Add a `stateSchema` to track how long each step takes
4. **Multiple runs**: Run the same workflow 5 times with different topics, compare quality scores

---

## What's Next

**Chapter 06: Memory Layers 1 & 2 — Message History and Observational Memory** — Add persistent memory so agents remember conversations across sessions. Build a Brand Voice Coach that learns your brand's personality.
