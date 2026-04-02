// ============================================
// Chapter 08: RAG - Teaching Agents from Documents
// File: src/mastra/tools/brand-knowledge.ts
// ============================================
//
// This tool lets agents query the brand knowledge base using vector similarity.
// It uses createVectorQueryTool() which wraps the full RAG query pipeline.
//
// NOTE: This tool requires an embedding model to convert queries to vectors.
// We use OpenAI's text-embedding-3-small for embeddings even though we use
// Ollama Cloud for chat — embedding models are specialized for vector search.

import { createVectorQueryTool } from "@mastra/rag";
import { openai } from "@ai-sdk/openai";
import { PgVector } from "@mastra/pg";

/**
 * Brand Knowledge Query Tool
 *
 * Searches the brand's document knowledge base using vector similarity.
 * The agent calls this when it needs brand-specific information.
 *
 * The tool:
 * 1. Takes a query string from the agent
 * 2. Embeds it using the embedding model
 * 3. Searches PgVector for similar document chunks
 * 4. Returns the matching text
 */
export const brandKnowledgeTool = createVectorQueryTool({
  id: "brand-knowledge-search",

  description:
    "Search the brand's knowledge base for guidelines, strategy, voice rules, " +
    "content pillars, and other brand-specific information. Use this whenever " +
    "you need to check brand guidelines or ensure content is on-brand.",

  // The vector index name in PgVector (must match what was created during ingestion)
  indexName: "brand-knowledge",

  // Embedding model for converting search queries to vectors
  model: openai.embedding("text-embedding-3-small"),

  // Vector store instance — same PgVector used for ingestion
  vectorStore: new PgVector({
    connectionString:
      process.env.POSTGRES_URL ?? "postgresql://postgres:postgres@localhost:5432/mastra",
  }),
});
