// ============================================
// Chapter 08: RAG - Teaching Agents from Documents
// File: src/scripts/seed-knowledge.ts
// ============================================
//
// Run this script to ingest brand documents into the vector store.
// It processes all .txt files in data/brand-docs/ and stores their
// embeddings in PostgreSQL/pgvector.
//
// Prerequisites:
// 1. PostgreSQL running: docker-compose up -d
// 2. OPENAI_API_KEY set (for embeddings) or configure Ollama embeddings
//
// Usage: npx tsx src/scripts/seed-knowledge.ts

import { createVectorStore, ingestDirectory } from "../mastra/rag/ingest.js";
import * as path from "node:path";

async function main() {
  console.log("===========================================");
  console.log(" Seeding Brand Knowledge Base");
  console.log("===========================================\n");

  // Create the vector store connection
  const vectorStore = createVectorStore();
  console.log("✓ Connected to PgVector\n");

  // Create the vector index if it doesn't exist.
  // dimension: 1536 for OpenAI text-embedding-3-small
  // metric: "cosine" for similarity search (most common for text)
  await vectorStore.createIndex({
    indexName: "brand-knowledge",
    dimension: 1536,
    metric: "cosine",
  });
  console.log('✓ Vector index "brand-knowledge" ready\n');

  // Ingest all brand documents from the data/brand-docs directory
  const docsDir = path.resolve("data/brand-docs");
  console.log(`📂 Ingesting documents from: ${docsDir}\n`);

  const totalChunks = await ingestDirectory(docsDir, vectorStore, {
    brandId: "fitpro",
    type: "brand-guide",
  });

  console.log(`\n✅ Ingestion complete! ${totalChunks} chunks stored.`);
  console.log('   Run "npm run dev" to chat with the brand-aware content writer.');

  // Close the connection
  await vectorStore.disconnect();
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  if (error.message?.includes("ECONNREFUSED")) {
    console.error("\n💡 Hint: Make sure PostgreSQL is running:");
    console.error("   docker-compose up -d");
  }
  process.exit(1);
});
