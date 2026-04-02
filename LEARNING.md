# Chapter 07: Memory Layers 3 & 4 — Working Memory and Semantic Recall

## What You'll Learn

This chapter completes Mastra's 4-layer memory system by adding **Working Memory** (persistent structured data) and **Semantic Recall** (meaning-based message search).

---

## Core Concepts

### 1. Complete Memory Architecture

| Layer | Name | Scope | What It Stores |
|-------|------|-------|---------------|
| 1 | Message History | Per-thread | Raw messages in chronological order |
| 2 | Observational Memory | Per-resource | Compressed observations from old conversations |
| 3 | **Working Memory** | **Per-resource** | **Structured data (brand profile, preferences)** |
| 4 | **Semantic Recall** | **Cross-thread** | **Relevant messages found by meaning** |

### 2. Layer 3: Working Memory

Working memory stores structured data that persists across ALL threads for a resource. It's like the agent's "notepad" — it writes down important facts and reads them back in every conversation.

```typescript
options: {
  workingMemory: {
    enabled: true,
    template: `# Brand Profile
- Brand Name: [not set]
- Tone: [not set]
- Audience: [not set]`,
  },
}
```

**How it works:**
1. You define a `template` — a text structure the agent should fill in
2. The agent gets an `update-working-memory` tool automatically
3. When the user shares relevant info, the agent updates the template
4. On every new conversation, the filled template is loaded into context

**Key property:** Working memory is **resource-scoped**, not thread-scoped. If you tell the agent your brand name in Thread A, it knows it in Thread B.

### 3. Layer 4: Semantic Recall

Semantic recall searches past messages by **meaning**, not just recency. It uses vector embeddings to find relevant messages across threads.

```typescript
options: {
  semanticRecall: {
    topK: 5,              // Return top 5 similar messages
    messageRange: {
      before: 2,          // Include 2 messages before each match
      after: 2,           // Include 2 messages after each match
    },
  },
}
```

**How it works:**
1. Messages are embedded as vectors when stored
2. When the agent needs context, it searches by semantic similarity
3. Results can span multiple threads (resource-scoped)
4. `messageRange` includes surrounding context for each match

**Example:** "What did we discuss about Instagram?" → finds messages about Instagram strategy from any thread, even if the word "Instagram" wasn't in recent messages.

### 4. Memory Scoping Summary

```
Resource: user-123
├── Working Memory (shared across all threads)
│   └── Brand Profile: { name: "FitPro", tone: "motivational" }
├── Semantic Recall Index (searchable across all threads)
│   └── Vector embeddings of all messages
├── Observations (from observational memory, resource-scoped)
│   └── "User prefers casual tone for Instagram"
├── Thread: session-1 (message history is per-thread)
│   └── Messages 1-50
└── Thread: session-2 (separate message history)
    └── Messages 1-20
```

---

## Project Structure (Changes from Chapter 06)

```
src/
├── index.ts                        # ← UPDATED: working memory + semantic recall demo
├── schemas/
│   ├── content-brief.ts            # Chapter 04
│   └── brand-profile.ts            # ← NEW: brand profile Zod schema
├── mastra/
│   ├── memory/
│   │   └── index.ts                # ← UPDATED: all 4 layers configured
│   └── ...
└── ...
```

---

## Key Takeaways

1. **Working memory = agent's notepad** — structured data persisting across threads
2. **Semantic recall = meaning search** — find relevant messages by similarity, not recency
3. **Resource scope vs thread scope** — working memory and semantic recall cross thread boundaries
4. **Templates guide the agent** — the template tells the agent WHAT to remember
5. **Auto-tools** — working memory adds `update-working-memory` tool automatically

---

## Exercises

1. **Cross-thread test**: Share brand details in one thread, start a new thread with a different `threadId` but same `resourceId` — verify working memory carries over
2. **Semantic search**: Discuss Instagram in thread 1, discuss TikTok in thread 2, then ask "What platforms have we discussed?" — semantic recall should find both
3. **Template customization**: Add new fields to the working memory template (e.g., `Post Frequency`, `Key Metrics`)
4. **topK tuning**: Change `topK` from 5 to 1 and observe how it affects recall quality

---

## What's Next

**Chapter 08: RAG — Teaching Agents from Documents** — Build a brand knowledge base by ingesting documents into vectors, then query them with the content writer agent.
