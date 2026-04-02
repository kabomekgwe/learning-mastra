# Chapter 20: The Content Creation Engine

## What You'll Learn

Build the main content creation UI — select a platform, enter a topic, and watch the AI pipeline generate content with quality scoring.

---

## Core Concepts

### 1. Content Creation Flow

```
User selects platform + enters topic
  ↓
POST /api/content/generate
  ↓
Content Factory Workflow runs:
  Research → Brief → Draft → Quality Gate (iterative)
  ↓
Generated content displayed with:
  - Draft text
  - Quality score
  - Iteration count
  - Feedback
```

### 2. API → Workflow Integration

```typescript
// API route calls the workflow
const workflow = mastra.getWorkflow("content-factory");
const run = await workflow.createRun();
const result = await run.start({ inputData: { platform, topic } });
```

### 3. Navigation

- `/` — Agent chat interface
- `/content/create` — Content generation
- `/brands` — Brand management

---

## Key Takeaways

1. **Workflows power the UI** — the content factory runs behind the API
2. **Quality scoring is visible** — users see the score and iteration count
3. **This is the core SaaS feature** — agencies use this page daily
4. **Phase 4 complete** — the SaaS foundation is built

---

## What's Next

**Chapter 21: Content Scheduling** — Calendar UI with drag-and-drop scheduling and publish workflows.
