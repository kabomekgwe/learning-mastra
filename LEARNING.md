# Chapter 12: Human-in-the-Loop — Approval Workflows

## What You'll Learn

This chapter introduces **workflow suspension** — the ability to pause a workflow, wait for human input, and resume execution. Essential for content approval, review gates, and any process that needs human judgment.

---

## Core Concepts

### 1. `suspend()` — Pausing for Human Input

Inside a step's `execute` function, call `suspend()` to pause:

```typescript
execute: async ({ inputData, resumeData, suspend }) => {
  if (!resumeData) {
    // First execution — suspend for human review
    await suspend({ draft: inputData.draft, reason: "Needs approval" });
  }
  // After resume — resumeData contains human's response
  return { decision: resumeData.decision };
}
```

### 2. `resumeSchema` — Typed Human Input

Define what data the human must provide:

```typescript
const step = createStep({
  id: "approval",
  inputSchema: z.object({ ... }),
  resumeSchema: z.object({
    decision: z.enum(["approve", "revise", "reject"]),
    notes: z.string().optional(),
  }),
  outputSchema: z.object({ ... }),
  execute: async ({ inputData, resumeData, suspend }) => { ... },
});
```

### 3. Workflow Result States

```typescript
const result = await run.start({ inputData });

if (result.status === "suspended") {
  // Workflow paused — needs human input
  // result.suspended contains the suspend payload

  const resumed = await run.resume({
    step: "step-id",
    resumeData: { decision: "approve" },
  });
}
```

### 4. The Suspend/Resume Flow

```
run.start()
  ↓
[Steps 1-4 execute normally]
  ↓
Step 5: suspend({ draft, reason })
  ↓
Result: { status: "suspended", suspended: [...] }
  ↓
[Human reviews, decides]
  ↓
run.resume({ step: "step-5", resumeData: { decision: "approve" } })
  ↓
Step 5 continues with resumeData
  ↓
Result: { status: "success", result: { ... } }
```

### 5. Suspend Payload

When you call `suspend(payload)`, the payload is included in the result. Use it to pass context to the human reviewer:

```typescript
await suspend({
  draft: "The content to review...",
  qualityScore: 6.5,
  feedback: ["Add stronger hook", "Include CTA"],
  reason: "Quality below threshold",
});
```

---

## Key Takeaways

1. **`suspend()` pauses workflow state** — persisted to storage, resumable later
2. **`resumeSchema` validates human input** — type-safe approval process
3. **`resumeData` is null on first execution** — use this to detect first vs resume run
4. **State persists indefinitely** — resume hours or days later
5. **This is the SaaS approval gate** — every content piece goes through human review

---

## What's Next

**Chapter 13: Guardrails — Making Agents Safe for Production** — Add input/output processors for prompt injection detection, PII redaction, and content moderation.
