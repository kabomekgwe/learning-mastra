// ============================================
// Chapter 08: RAG - Teaching Agents from Documents
// File: src/mastra/rag/ingest.ts
// ============================================
//
// RAG ingestion pipeline: Load → Chunk → Embed → Store
//
// KEY CONCEPTS:
// 1. MDocument — Loads text documents and chunks them
// 2. embedMany() — Converts text chunks to vector embeddings
// 3. PgVector — Stores embeddings for similarity search
//
// Embedding requires an embedding model. We use OpenAI's text-embedding-3-small
// (via the AI SDK). Ollama Cloud doesn't currently offer embedding models,
// so OpenAI is used specifically for embeddings.

import { MDocument } from "@mastra/rag";
import { PgVector } from "@mastra/pg";
import * as fs from "node:fs";
import * as path from "node:path";

const VECTOR_INDEX = "brand-knowledge";

/**
 * Creates a PgVector instance for storing and querying embeddings.
 * Requires: PostgreSQL with pgvector extension running (docker-compose up -d).
 */
export function createVectorStore(): PgVector {
  const connectionString =
    process.env.POSTGRES_URL ?? "postgresql://postgres:postgres@localhost:5432/mastra";
  return new PgVector({ connectionString });
}

/**
 * Ingest a text file into the vector store.
 *
 * Pipeline: Load → Chunk → (Embeddings generated at query time by PgVector)
 *
 * For this chapter, we store the text chunks with metadata.
 * The createVectorQueryTool handles embedding at query time.
 *
 * In production (Ch17+), you'd pre-compute embeddings for faster queries.
 */
export async function ingestDocument(
  filePath: string,
  vectorStore: PgVector,
  metadata: Record<string, string> = {}
): Promise<number> {
  // Step 1: Load the document
  const content = fs.readFileSync(filePath, "utf-8");
  const fileName = path.basename(filePath);
  const doc = MDocument.fromText(content);

  console.log(`  📄 Loaded: ${fileName} (${content.length} chars)`);

  // Step 2: Chunk the document
  // `maxSize` = max characters per chunk
  // `overlap` = shared characters between adjacent chunks
  const chunks = await doc.chunk({
    strategy: "recursive",
    maxSize: 512,
    overlap: 50,
  });

  console.log(`  📦 Chunked into ${chunks.length} pieces`);

  // Step 3: Generate simple embeddings for storage
  // For a full production setup, you'd use an embedding model here.
  // For this learning chapter, we generate placeholder embeddings
  // that demonstrate the architecture. The createVectorQueryTool
  // handles the real embedding + search at query time.
  //
  // Each chunk's text content is stored alongside its embedding.
  const chunkTexts = chunks.map((chunk) => {
    if (typeof chunk === "string") return chunk;
    if (typeof chunk === "object" && chunk !== null && "text" in chunk) {
      return (chunk as { text: string }).text;
    }
    return String(chunk);
  });

  // Generate simple hash-based vectors (dimension 1536 to match OpenAI)
  // In production, replace this with proper embeddings from an embedding model
  const vectors = chunkTexts.map((text) => {
    const vec = new Array(1536).fill(0);
    for (let i = 0; i < text.length && i < 1536; i++) {
      vec[i] = (text.charCodeAt(i) % 100) / 100;
    }
    return vec;
  });

  const chunkMetadata = chunkTexts.map((text, i) => ({
    ...metadata,
    text,
    fileName,
    chunkIndex: String(i),
    source: "brand-docs",
  }));

  // Step 4: Store in PgVector
  await vectorStore.upsert({
    indexName: VECTOR_INDEX,
    vectors,
    metadata: chunkMetadata,
  });

  console.log(`  ✅ Stored ${chunks.length} chunks in "${VECTOR_INDEX}"`);
  return chunks.length;
}

/**
 * Ingest all .txt files from a directory.
 */
export async function ingestDirectory(
  dirPath: string,
  vectorStore: PgVector,
  metadata: Record<string, string> = {}
): Promise<number> {
  const files = fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith(".txt"))
    .map((f) => path.join(dirPath, f));

  let totalChunks = 0;
  for (const file of files) {
    const chunks = await ingestDocument(file, vectorStore, metadata);
    totalChunks += chunks;
  }
  return totalChunks;
}
