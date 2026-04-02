// ============================================
// Chapter 41: Semantic Caching
// File: src/mastra/cache/semantic-cache.ts
// ============================================
//
// Cache LLM responses by query similarity to reduce cost and latency.
// Before calling the LLM, embed the query and search for semantically
// similar past queries. If a match is found above the threshold, return
// the cached response instead of making a new LLM call.
//
// KEY CONCEPTS:
// 1. Embedding-based cache keys -- queries are matched by meaning, not exact text
// 2. Similarity threshold -- configurable (default 0.92) to control cache hit sensitivity
// 3. TTL -- cached responses expire after maxAgeMs (default 24 hours)
// 4. Uses existing PgVector + OpenAI embeddings infrastructure

import { PgVector } from "@mastra/pg";
import { openai } from "@ai-sdk/openai";
import { embed } from "ai";

interface SemanticCacheOpts {
  connectionString?: string;
  indexName?: string;
  threshold?: number;
  maxAgeMs?: number;
}

interface CacheHit {
  response: string;
  similarity: number;
}

/**
 * Semantic Cache -- stores and retrieves LLM responses by query similarity.
 *
 * Instead of exact string matching, it embeds queries into vectors and
 * uses cosine similarity to find previously answered similar questions.
 * This means "best time to post on Instagram" and "when should I post
 * on Instagram" will hit the same cache entry.
 */
export class SemanticCache {
  private vectorStore: PgVector;
  private indexName: string;
  private threshold: number;
  private maxAgeMs: number;

  constructor(opts: SemanticCacheOpts = {}) {
    const connectionString =
      opts.connectionString ??
      process.env.POSTGRES_URL ??
      "postgresql://postgres:postgres@localhost:5432/mastra";

    this.vectorStore = new PgVector({ connectionString, id: "semantic-cache" });
    this.indexName = opts.indexName ?? "semantic-cache";
    this.threshold = opts.threshold ?? 0.92;
    this.maxAgeMs = opts.maxAgeMs ?? 24 * 60 * 60 * 1000;
  }

  /**
   * Look up a semantically similar cached response for the given query.
   * Returns the cached response and similarity score, or null on miss.
   */
  async get(query: string): Promise<CacheHit | null> {
    const { embedding } = await embed({
      model: openai.embedding("text-embedding-3-small"),
      value: query,
    });

    const results = await this.vectorStore.query({
      indexName: this.indexName,
      queryVector: embedding,
      topK: 1,
    });

    if (!results || results.length === 0) return null;

    const top = results[0];
    const similarity = top.score ?? 0;
    const metadata = top.metadata as Record<string, string> | undefined;

    if (!metadata) return null;

    // Check similarity threshold
    if (similarity < this.threshold) return null;

    // Check TTL expiry
    const createdAt = Number(metadata.createdAt);
    if (Date.now() - createdAt > this.maxAgeMs) return null;

    return { response: metadata.response, similarity };
  }

  /**
   * Cache a query-response pair by embedding the query and storing it
   * alongside the response text in metadata.
   */
  async set(query: string, response: string): Promise<void> {
    const { embedding } = await embed({
      model: openai.embedding("text-embedding-3-small"),
      value: query,
    });

    await this.vectorStore.upsert({
      indexName: this.indexName,
      vectors: [embedding],
      metadata: [
        {
          query,
          response,
          createdAt: Date.now().toString(),
        },
      ],
    });
  }

  /**
   * Clear all cached entries by deleting and recreating the index.
   */
  async clear(): Promise<void> {
    try {
      await this.vectorStore.deleteIndex({ indexName: this.indexName });
    } catch {
      // Index may not exist yet -- that's fine
    }
    await this.vectorStore.createIndex({
      indexName: this.indexName,
      dimension: 1536,
    });
  }
}

/** Default singleton instance using environment configuration. */
export const semanticCache = new SemanticCache();
