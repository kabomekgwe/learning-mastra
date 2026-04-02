// ============================================
// Chapter 43: Hybrid Search - Combining Keyword + Vector
// File: src/mastra/rag/hybrid-search.ts
// ============================================
//
// Pure vector search can miss results that share keywords but differ
// semantically, and vice versa. Hybrid search combines both approaches
// and uses Reciprocal Rank Fusion (RRF) to merge results.
//
// KEY CONCEPTS:
// 1. Keyword search — TF-IDF-style scoring against chunk text
// 2. Vector search — Embedding similarity via PgVector
// 3. Reciprocal Rank Fusion (RRF) — merge algorithm: score = sum(1/(k+rank))
// 4. Configurable weights — tune keyword vs vector importance

import { PgVector } from "@mastra/pg";
import { openai } from "@ai-sdk/openai";
import { embed } from "ai";

export interface SearchResult {
  text: string;
  score: number;
  source: "keyword" | "vector" | "hybrid";
}

export interface HybridSearchOptions {
  vectorStore: PgVector;
  indexName: string;
  keywordWeight?: number; // default 0.3
  vectorWeight?: number; // default 0.7
  topK?: number; // default 5
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "is",
  "in",
  "on",
  "for",
  "to",
  "of",
  "and",
  "or",
  "with",
  "that",
  "this",
]);

/**
 * Tokenize a string into lowercase words, removing stop words.
 */
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .split(/\W+/)
    .filter((w) => w.length > 0 && !STOP_WORDS.has(w));
}

/**
 * Score a chunk's text against query tokens using term frequency.
 * Returns count of query terms found in chunk / total query terms.
 */
function tfScore(chunkText: string, queryTokens: string[]): number {
  if (queryTokens.length === 0) return 0;
  const lowerChunk = chunkText.toLowerCase();
  const matches = queryTokens.filter((token) => lowerChunk.includes(token));
  return matches.length / queryTokens.length;
}

/**
 * Keyword search: fetch chunks from PgVector and score by term frequency.
 *
 * Uses a zero vector to retrieve a broad set of chunks, then ranks
 * them by how many query keywords appear in the chunk text.
 */
export async function keywordSearch(
  query: string,
  vectorStore: PgVector,
  indexName: string,
  topK: number
): Promise<SearchResult[]> {
  const queryTokens = tokenize(query);

  // Fetch a broad set of chunks using a zero vector
  const zeroVector = new Array(1536).fill(0);
  const rawResults = await vectorStore.query({
    indexName,
    queryVector: zeroVector,
    topK: 50,
  });

  // Score each chunk by keyword overlap
  const scored: SearchResult[] = rawResults
    .filter((r: any) => r.metadata?.text)
    .map((r: any) => ({
      text: r.metadata.text as string,
      score: tfScore(r.metadata.text as string, queryTokens),
      source: "keyword" as const,
    }))
    .filter((r) => r.score > 0);

  // Sort descending by score and take topK
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}

/**
 * Vector search: embed the query and find semantically similar chunks.
 */
export async function vectorSearch(
  query: string,
  vectorStore: PgVector,
  indexName: string,
  topK: number
): Promise<SearchResult[]> {
  const { embedding } = await embed({
    model: openai.embedding("text-embedding-3-small"),
    value: query,
  });

  const rawResults = await vectorStore.query({
    indexName,
    queryVector: embedding,
    topK,
  });

  return rawResults
    .filter((r: any) => r.metadata?.text)
    .map((r: any, i: number) => ({
      text: r.metadata.text as string,
      score: r.score ?? 1 / (i + 1),
      source: "vector" as const,
    }));
}

/**
 * Reciprocal Rank Fusion: merge keyword and vector result lists.
 *
 * For each result: rrfScore += weight * (1 / (k + rank))
 * If the same text appears in both lists, scores are summed.
 */
export function reciprocalRankFusion(
  keywordResults: SearchResult[],
  vectorResults: SearchResult[],
  keywordWeight: number,
  vectorWeight: number
): SearchResult[] {
  const RRF_K = 60;
  const scoreMap = new Map<string, number>();

  for (let rank = 0; rank < keywordResults.length; rank++) {
    const text = keywordResults[rank].text;
    const prev = scoreMap.get(text) ?? 0;
    scoreMap.set(text, prev + keywordWeight * (1 / (RRF_K + rank)));
  }

  for (let rank = 0; rank < vectorResults.length; rank++) {
    const text = vectorResults[rank].text;
    const prev = scoreMap.get(text) ?? 0;
    scoreMap.set(text, prev + vectorWeight * (1 / (RRF_K + rank)));
  }

  const merged: SearchResult[] = Array.from(scoreMap.entries()).map(
    ([text, score]) => ({ text, score, source: "hybrid" as const })
  );

  merged.sort((a, b) => b.score - a.score);
  return merged;
}

/**
 * Hybrid search: run keyword and vector searches in parallel,
 * then merge with Reciprocal Rank Fusion.
 */
export async function hybridSearch(
  query: string,
  opts: HybridSearchOptions
): Promise<SearchResult[]> {
  const keywordWeight = opts.keywordWeight ?? 0.3;
  const vectorWeight = opts.vectorWeight ?? 0.7;
  const topK = opts.topK ?? 5;

  const [kwResults, vecResults] = await Promise.all([
    keywordSearch(query, opts.vectorStore, opts.indexName, topK * 2),
    vectorSearch(query, opts.vectorStore, opts.indexName, topK * 2),
  ]);

  const fused = reciprocalRankFusion(
    kwResults,
    vecResults,
    keywordWeight,
    vectorWeight
  );

  return fused.slice(0, topK);
}
