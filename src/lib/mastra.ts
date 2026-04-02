// ============================================
// Chapter 16: Next.js Integration
// File: src/lib/mastra.ts
// ============================================
//
// Server-side Mastra singleton for Next.js.
//
// KEY CONCEPT: Mastra must be initialized ONCE on the server and reused
// across all API route handlers. This singleton pattern prevents creating
// multiple connections to databases, vector stores, etc.
//
// In Next.js, server-side modules are cached per process. Using a module-level
// variable ensures the Mastra instance is shared across all requests.
//
// This file re-exports the Mastra instance from src/mastra/index.ts
// and adds Next.js-specific configuration.

// Re-export the central Mastra instance.
// All agents, tools, workflows, and storage are configured there.
export { mastra } from "../mastra/index.js";
