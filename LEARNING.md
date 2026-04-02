# Chapter 16: Next.js Integration — From CLI to Web Application

## What You'll Learn

Migrate the entire Mastra system from CLI to a Next.js web application. All agents become accessible via HTTP API routes with a chat UI.

---

## Core Concepts

### 1. Architecture

```
Browser (Client)          Next.js Server
┌──────────────┐         ┌──────────────────────┐
│ Chat UI      │ ──HTTP──→ │ API Routes            │
│ (React)      │         │ /api/agents/:id/...   │
│              │ ←SSE──── │         ↓              │
│              │         │ Mastra Singleton       │
└──────────────┘         │ (agents, tools, etc.)  │
                         └──────────────────────┘
```

### 2. Server-Side Singleton

```typescript
// src/lib/mastra.ts
export { mastra } from "../mastra/index.js";
```

Mastra is initialized ONCE per server process. All API routes share the same instance.

### 3. API Routes

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/agents/:id/generate` | POST | Full response (non-streaming) |
| `/api/agents/:id/stream` | POST | Streaming response via SSE |

### 4. Streaming over HTTP

```typescript
const stream = new ReadableStream({
  async start(controller) {
    const agentStream = await agent.stream(message);
    for await (const chunk of agentStream.textStream) {
      controller.enqueue(new TextEncoder().encode(chunk));
    }
    controller.close();
  },
});
return new Response(stream);
```

### 5. Next.js Configuration for Mastra

```javascript
// next.config.js
const nextConfig = {
  serverExternalPackages: [
    "@mastra/core", "@mastra/memory", "@mastra/pg", // etc.
  ],
};
```

Native packages must be excluded from webpack bundling.

---

## How to Run

```bash
# Start the Next.js dev server
npm run dev

# Open http://localhost:3000
# Select an agent and start chatting!

# CLI still works:
npm run cli
```

---

## Project Structure (Changes from Chapter 15)

```
├── next.config.js                   # ← NEW: Next.js config
├── src/
│   ├── app/
│   │   ├── layout.tsx               # ← NEW: root layout
│   │   ├── page.tsx                 # ← NEW: home page with chat
│   │   └── api/agents/[agentId]/
│   │       ├── generate/route.ts    # ← NEW: generate API
│   │       └── stream/route.ts      # ← NEW: streaming API
│   ├── components/chat/
│   │   └── chat-interface.tsx       # ← NEW: client chat component
│   ├── lib/
│   │   └── mastra.ts               # ← NEW: server singleton
│   ├── mastra/                      # Existing Mastra code (unchanged!)
│   └── ...
```

---

## Key Takeaways

1. **Mastra code stays the same** — the entire `src/mastra/` directory is unchanged
2. **Singleton pattern** — one Mastra instance shared across all requests
3. **API routes wrap agents** — HTTP layer on top of generate()/stream()
4. **ReadableStream for SSE** — standard Web Streams API for streaming
5. **This is the SaaS skeleton** — every future chapter adds features to this app

---

## What's Next

**Chapter 17: Database Layer** — Add PostgreSQL with Drizzle ORM for the full SaaS data model.
