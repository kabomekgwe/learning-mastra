# Chapter 08: RAG — Teaching Agents from Documents

## What You'll Learn

This chapter introduces **RAG (Retrieval Augmented Generation)** — the technique of feeding agents relevant document knowledge before generating responses. Your content writer now consults the brand knowledge base before writing anything.

---

## Core Concepts

### 1. What is RAG?

RAG = **Retrieve** relevant context, then **Generate** with it.

Without RAG: Agent writes from general knowledge → might be off-brand
With RAG: Agent retrieves brand guidelines first → writes on-brand content

```
User: "Write an Instagram post about morning workouts"
  ↓
Agent calls brand-knowledge-search("Instagram content guidelines morning workouts")
  ↓
RAG returns: "Instagram: Carousel posts for education, Reels for quick tips..."
           + "Tone: Motivational, energetic, inclusive"
           + "Hashtags: #FitPro #SmartTraining"
  ↓
Agent writes on-brand content using the retrieved guidelines
```

### 2. The RAG Pipeline

```
Documents → Chunk → Embed → Store (ingestion)
Query → Embed → Search → Retrieve → Generate (retrieval)
```

**Ingestion** (one-time):
1. **Load**: Read documents (`.txt`, `.pdf`, `.html`)
2. **Chunk**: Split into smaller pieces (512 chars, 50 overlap)
3. **Embed**: Convert each chunk to a vector (1536-dim for OpenAI)
4. **Store**: Save vectors in PgVector

**Retrieval** (per query):
1. **Embed query**: Convert user's question to a vector
2. **Search**: Find top-K most similar chunks in PgVector
3. **Inject**: Add retrieved chunks to the LLM context
4. **Generate**: LLM writes using the retrieved information

### 3. Key APIs

**MDocument** — Document loading and chunking:
```typescript
import { MDocument } from "@mastra/rag";

const doc = MDocument.fromText("...");     // or fromPdf, fromHtml
const chunks = await doc.chunk({ strategy: "recursive", size: 512, overlap: 50 });
const embeddings = await doc.embed({ provider: "OPEN_AI", model: "text-embedding-3-small" });
```

**PgVector** — Vector storage and querying:
```typescript
import { PgVector } from "@mastra/pg";

const pgVector = new PgVector({ connectionString: "postgresql://..." });
await pgVector.createIndex({ indexName: "brand-knowledge", dimension: 1536, metric: "cosine" });
await pgVector.upsert({ indexName: "brand-knowledge", vectors: embeddings, metadata: [...] });
```

**createVectorQueryTool** — Ready-made RAG tool for agents:
```typescript
import { createVectorQueryTool } from "@mastra/rag";

const tool = createVectorQueryTool({
  id: "brand-knowledge-search",
  description: "Search brand knowledge base",
  vectorStoreName: "pgVector",
  indexName: "brand-knowledge",
  topK: 5,
});
```

### 4. Chunking Strategies

| Strategy | Best For | How It Works |
|----------|----------|-------------|
| `recursive` | Prose, articles | Splits by paragraphs → sentences → characters |
| `character` | Fixed-size needs | Splits at exact character boundaries |
| `markdown` | Structured docs | Splits at heading boundaries |

**Parameters:**
- `size`: Max characters per chunk (512 is a good default)
- `overlap`: Shared characters between chunks (50 preserves context at boundaries)

### 5. Vector Similarity

Embeddings are high-dimensional vectors where similar text = similar vectors. PgVector supports three distance metrics:

| Metric | Best For | How It Measures |
|--------|----------|----------------|
| `cosine` | Text similarity (default) | Angle between vectors |
| `l2` | Exact distance | Euclidean distance |
| `innerProduct` | Dot product scoring | Magnitude matters |

---

## Setup

```bash
# 1. Start PostgreSQL with pgvector
docker-compose up -d

# 2. Seed the knowledge base
npx tsx src/scripts/seed-knowledge.ts

# 3. Chat with the RAG-enhanced writer
npm run dev
```

---

## Project Structure (Changes from Chapter 07)

```
├── docker-compose.yml                  # ← NEW: PostgreSQL + pgvector
├── data/brand-docs/
│   ├── fitpro-brand-guide.txt          # ← NEW: brand voice guide
│   └── fitpro-content-strategy.txt     # ← NEW: content strategy doc
├── src/
│   ├── index.ts                        # ← REWRITTEN: RAG demo
│   ├── scripts/
│   │   └── seed-knowledge.ts           # ← NEW: document ingestion script
│   ├── mastra/
│   │   ├── index.ts                    # ← UPDATED: added vectors config
│   │   ├── rag/
│   │   │   └── ingest.ts              # ← NEW: ingestion pipeline
│   │   ├── tools/
│   │   │   └── brand-knowledge.ts     # ← NEW: vector query tool
│   │   └── agents/
│   │       └── content-writer.ts      # ← NEW: RAG-enhanced writer
│   └── ...
```

---

## Key Takeaways

1. **RAG = retrieve then generate** — agents consult documents before responding
2. **Chunking matters** — smaller, well-overlapped chunks give better retrieval
3. **Embeddings enable semantic search** — find by meaning, not keywords
4. **PgVector stores everything** — vectors + metadata in PostgreSQL
5. **createVectorQueryTool simplifies** — one function wraps the full RAG query
6. **This is the SaaS's brand engine** — every client's brand knowledge lives in vectors

---

## Exercises

1. **Add a document**: Create a new brand doc and re-run the seed script
2. **Metadata filtering**: Add `brandId` metadata and filter queries by brand
3. **Chunk size experiment**: Try chunk sizes of 256, 512, 1024 and compare retrieval quality
4. **Multiple brands**: Ingest docs for a second brand and query with metadata filters

---

## What's Next

**Chapter 09: Multi-Agent Systems — Delegation and Supervision** — Build a 4-agent content team with a supervisor that delegates to specialist sub-agents.
