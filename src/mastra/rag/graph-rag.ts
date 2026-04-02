// ============================================
// Chapter 34: GraphRAG — Knowledge Graphs + Vector Search
// File: src/mastra/rag/graph-rag.ts
// ============================================
//
// GraphRAG enhances standard vector search by building a knowledge graph
// from document chunks. Instead of just finding similar text, it discovers
// relationships and traverses connections between concepts.
//
// HOW IT WORKS:
// 1. Documents are chunked (same as standard RAG)
// 2. Chunks become NODES in a knowledge graph
// 3. Semantic relationships between chunks become EDGES
// 4. Queries use BOTH vector similarity AND graph traversal
//
// ADVANTAGES OVER STANDARD RAG:
// - Discovers indirect connections ("A relates to B, B relates to C")
// - Better at multi-hop reasoning questions
// - Surfaces related context that pure similarity might miss
// - Understands document structure and relationships
//
// MASTRA API:
// ```typescript
// import { GraphRAG, createGraphRAGTool } from "@mastra/rag";
//
// // Build the knowledge graph
// const graphRag = new GraphRAG();
// graphRag.createGraph(chunks, embeddings);
//
// // Create a tool for agents
// const graphTool = createGraphRAGTool({
//   id: "brand-graph-search",
//   description: "Search brand knowledge using graph relationships",
//   graphRag,
//   vectorStore: pgVector,
//   indexName: "brand-knowledge",
//   model: openai.embedding("text-embedding-3-small"),
// });
// ```
//
// WHEN TO USE:
// - Standard RAG: Simple fact retrieval ("What is our brand tone?")
// - GraphRAG: Relationship questions ("How does our tone relate to our audience?")
// - Hybrid: Both for comprehensive retrieval

import { GraphRAG } from "@mastra/rag";

/**
 * GraphRAG instance for the brand knowledge base.
 *
 * In production:
 * 1. Build graph during document ingestion (seed script)
 * 2. Attach createGraphRAGTool to agents
 * 3. Agent uses graph traversal for complex queries
 */
export const brandGraphRAG = new GraphRAG();

/**
 * Build the knowledge graph from chunks and embeddings.
 * Call this during the ingestion pipeline (seed-knowledge.ts).
 *
 * @param chunks - Document chunks with text and metadata
 * @param embeddings - Vector embeddings for each chunk
 */
export function buildBrandKnowledgeGraph(
  chunks: Array<{ text: string; metadata: Record<string, any> }>,
  embeddings: Array<{ vector: number[] }>
) {
  brandGraphRAG.createGraph(chunks, embeddings);
  console.log(`  📊 Knowledge graph built: ${chunks.length} nodes`);
}
