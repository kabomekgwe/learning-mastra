// ============================================
// Chapter 43: Hybrid Search Tool
// File: src/mastra/tools/hybrid-knowledge.ts
// ============================================
//
// Agent tool that exposes hybrid search (keyword + vector + combined)
// against the brand knowledge base. More comprehensive than pure
// vector search — catches results that either approach alone would miss.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import {
  hybridSearch,
  keywordSearch,
  vectorSearch,
} from "../rag/hybrid-search.js";
import { PgVector } from "@mastra/pg";

const INDEX_NAME = "brand-knowledge";

function createVectorStore(): PgVector {
  const connectionString =
    process.env.POSTGRES_URL ??
    "postgresql://postgres:postgres@localhost:5432/mastra";
  return new PgVector({ connectionString });
}

export const hybridKnowledgeTool = createTool({
  id: "hybrid-knowledge-search",

  description:
    "Search the brand knowledge base using hybrid search (keyword + vector + combined). " +
    "More comprehensive than pure vector search — catches results that either approach alone would miss.",

  inputSchema: z.object({
    query: z.string().describe("Search query"),
    mode: z
      .enum(["hybrid", "keyword", "vector"])
      .default("hybrid")
      .describe("Search mode"),
  }),

  outputSchema: z.object({
    results: z.array(
      z.object({
        text: z.string(),
        score: z.number(),
        source: z.string(),
      })
    ),
    mode: z.string(),
    totalResults: z.number(),
  }),

  execute: async ({ query, mode: rawMode }) => {
    const mode = rawMode ?? "hybrid";
    const vectorStore = createVectorStore();
    const topK = 5;

    let results;

    if (mode === "keyword") {
      results = await keywordSearch(query, vectorStore, INDEX_NAME, topK);
    } else if (mode === "vector") {
      results = await vectorSearch(query, vectorStore, INDEX_NAME, topK);
    } else {
      results = await hybridSearch(query, {
        vectorStore,
        indexName: INDEX_NAME,
        topK,
      });
    }

    return {
      results: results.map((r) => ({
        text: r.text,
        score: r.score,
        source: r.source,
      })),
      mode: mode as string,
      totalResults: results.length,
    };
  },
});
