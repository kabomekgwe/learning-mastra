# Chapter 15: Advanced Workflows — Loops, Iteration, and Composition

## What You'll Learn

Master advanced workflow patterns: iterative quality refinement with `.dountil()`, parallel execution, and workflow composition for multi-platform content factories.

---

## Core Concepts

### 1. Advanced Workflow Methods

| Method | Pattern | Description |
|--------|---------|-------------|
| `.then()` | Sequential | Run steps one after another (Ch05) |
| `.parallel()` | Concurrent | Run multiple steps at once |
| `.branch()` | Conditional | Route to different steps based on conditions |
| `.dountil()` | Loop until | Repeat step until condition is true |
| `.dowhile()` | Loop while | Repeat step while condition is true |
| `.foreach()` | Iterate | Run step for each item in an array |
| `.map()` | Transform | Transform data between steps |

### 2. `.dountil()` — Quality Refinement Loop

```typescript
workflow
  .then(draftStep)
  .dountil(
    qualityGateStep,
    async ({ inputData }) => {
      // Return true to STOP the loop
      return inputData.qualityPassed || inputData.iteration >= 3;
    }
  )
  .commit();
```

The step runs, then the condition is checked. If false, the step runs again with its own output as input.

### 3. State Management Across Loops

```typescript
const step = createStep({
  stateSchema: z.object({ iterationCount: z.number().optional() }),
  execute: async ({ inputData, state, setState }) => {
    const iteration = (state?.iterationCount ?? 0) + 1;
    setState({ iterationCount: iteration });
    // ...
  },
});
```

### 4. The Content Factory

```
Input: { platform, topic }
  ↓
Research → Brief → Draft → Quality Gate ←─┐
                                │          │
                          score >= 8?      │
                          ├─ Yes: Done     │
                          └─ No: Loop ─────┘
                               (max 3)
```

---

## Key Takeaways

1. **`.dountil()` for quality loops** — iterate until content meets threshold
2. **State persists across iterations** — track iteration count, scores, etc.
3. **Max iterations prevent infinite loops** — always set an upper bound
4. **This factory powers the SaaS** — every content request uses this pattern

---

## What's Next

**Chapter 16: Next.js Integration** — Migrate from CLI to web application. Start building the SaaS UI.
