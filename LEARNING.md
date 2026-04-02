# Chapter 09: Multi-Agent Systems — Delegation and Supervision

## What You'll Learn

This chapter introduces **multi-agent systems** — coordinating multiple specialized agents to accomplish complex tasks. You'll build a 4-agent content team led by a supervisor.

---

## Core Concepts

### 1. Why Multi-Agent?

Single agents struggle with complex tasks that require multiple skills. Multi-agent systems decompose work:

| Approach | Pros | Cons |
|----------|------|------|
| **Single generalist agent** | Simple, one model call | Jack-of-all-trades, master of none |
| **Multi-agent team** | Each agent excels at its role | More complex, more tokens |

### 2. The Supervisor Pattern

```
User Request
    ↓
┌──────────────────┐
│  Supervisor       │  ← Orchestrator: decides WHO does WHAT
│  (has delegation  │
│   tools)          │
└──┬───┬───┬───────┘
   ↓   ↓   ↓
  ┌─┐ ┌─┐ ┌─┐
  │C│ │H│ │R│      ← Specialists: each has one focused role
  │o│ │a│ │e│
  │p│ │s│ │v│
  │y│ │h│ │i│
  └─┘ └─┘ └─┘
```

### 3. Agent-as-Tool Pattern

The key technique: wrap each specialist's `generate()` as a tool:

```typescript
function createDelegationTool(agent: Agent, toolId: string, description: string) {
  return createTool({
    id: toolId,
    description,
    inputSchema: z.object({ task: z.string() }),
    outputSchema: z.object({ agentId: z.string(), response: z.string() }),
    execute: async (inputData) => {
      const response = await agent.generate(inputData.task);
      return { agentId: agent.id, response: response.text };
    },
  });
}
```

The supervisor sees these as regular tools and delegates autonomously.

### 4. Our Content Team

| Agent | Role | Tools |
|-------|------|-------|
| **Content Supervisor** | Coordinates the team | delegate-to-copywriter, delegate-to-hashtag-researcher, delegate-to-reviewer |
| **Copywriter** | Writes post text | None (pure generation) |
| **Hashtag Researcher** | Finds optimal hashtags | analyze-hashtag (from Ch03) |
| **Content Reviewer** | Checks brand consistency | brand-knowledge-search (from Ch08) |

### 5. Delegation Flow

```
1. User: "Create an Instagram post about morning workouts"
2. Supervisor decides to call delegate-to-copywriter
3. Copywriter generates the post text
4. Supervisor calls delegate-to-hashtag-researcher
5. Hashtag agent researches and returns recommendations
6. Supervisor calls delegate-to-reviewer
7. Reviewer checks the draft against brand guidelines
8. Supervisor compiles: post + hashtags + review score
```

---

## Project Structure (Changes from Chapter 08)

```
src/mastra/
├── agents/
│   ├── content-supervisor.ts       # ← NEW: team orchestrator
│   ├── copywriter-agent.ts         # ← NEW: writing specialist
│   ├── hashtag-agent.ts            # ← NEW: hashtag specialist
│   ├── review-agent.ts             # ← NEW: review specialist
│   └── ...                         # Previous agents
├── tools/
│   ├── delegate-to-agent.ts        # ← NEW: delegation tool factory
│   └── ...                         # Previous tools
└── index.ts                        # ← UPDATED: all agents registered
```

---

## Key Takeaways

1. **Specialists outperform generalists** — focused instructions = better output
2. **Agent-as-tool is the pattern** — wrap `generate()` in `createTool()`
3. **The supervisor orchestrates** — it decides the order and what to delegate
4. **Token cost scales** — each delegation = a separate LLM call
5. **This team becomes the SaaS engine** — every content request flows through this architecture

---

## Exercises

1. **Add a specialist**: Create a "Visual Concept" agent that suggests image/video ideas
2. **Parallel delegation**: Can the supervisor call copywriter and hashtag researcher simultaneously?
3. **Memory sharing**: Add memory to the supervisor so it remembers past content requests
4. **Error handling**: What happens if a specialist agent fails? How should the supervisor handle it?

---

## What's Next

**Chapter 10: Evals — Measuring Agent Quality** — Build evaluation scorers to quantitatively measure content quality, brand consistency, and engagement prediction.
