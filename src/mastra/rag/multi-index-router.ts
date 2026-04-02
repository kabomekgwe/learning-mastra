// ============================================
// Chapter 94: Multi-Index RAG Router
// File: src/mastra/rag/multi-index-router.ts
// ============================================
//
// Route queries to different knowledge bases based on content.
// Brand docs, competitor intel, industry trends — each in its own
// index, queried only when relevant.
//
// KEY CONCEPTS:
// 1. Index registry — named indexes with descriptions
// 2. Query routing — classify query -> select best index
// 3. Multi-index search — query multiple indexes when needed
// 4. Result fusion — merge results from different indexes

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

// ── Types ──────────────────────────────────────────────────

export interface IndexDefinition {
  name: string;
  description: string;
  tags: string[];
  searchFn: (query: string) => Promise<Array<{ text: string; score: number }>>;
}

export interface RoutingDecision {
  selectedIndexes: string[];
  reasoning: string;
  confidence: number;
}

export interface MultiIndexResult {
  results: Array<{ indexName: string; text: string; score: number }>;
  routing: RoutingDecision;
  totalResults: number;
}

// ── Structured output schema ───────────────────────────────

const routingSchema = z.object({
  selectedIndexes: z
    .array(z.string())
    .describe("Names of the indexes to search"),
  reasoning: z
    .string()
    .describe("Why these indexes were selected"),
  confidence: z
    .number()
    .describe("Confidence in routing decision, 0 to 1"),
});

// ── Multi-Index Router ─────────────────────────────────────

/**
 * Routes queries to the most relevant knowledge base indexes.
 * An LLM agent classifies the query and selects which indexes to search.
 */
export class MultiIndexRouter {
  private indexes = new Map<string, IndexDefinition>();

  /** Register a searchable index. */
  registerIndex(index: IndexDefinition): void {
    this.indexes.set(index.name, index);
  }

  /** Get all registered indexes. */
  getIndexes(): IndexDefinition[] {
    return Array.from(this.indexes.values());
  }

  /** Use an agent to decide which indexes match a query. */
  async route(
    query: string,
    routerAgent: Agent
  ): Promise<RoutingDecision> {
    const indexList = this.getIndexes()
      .map(
        (idx) =>
          `- "${idx.name}": ${idx.description} [tags: ${idx.tags.join(", ")}]`
      )
      .join("\n");

    const prompt = `You are a query router. Given a user query and available knowledge indexes, select which indexes should be searched. Select only the most relevant ones.\n\nAvailable indexes:\n${indexList}\n\nQuery: "${query}"\n\nSelect the indexes to search. Use exact index names from the list.`;

    const result = await routerAgent.generate(prompt, {
      structuredOutput: { schema: routingSchema },
    });

    return result.object;
  }

  /** Route the query and search all selected indexes in parallel. */
  async search(
    query: string,
    routerAgent: Agent
  ): Promise<MultiIndexResult> {
    const routing = await this.route(query, routerAgent);

    // Search all selected indexes in parallel
    const searchPromises = routing.selectedIndexes
      .filter((name) => this.indexes.has(name))
      .map(async (name) => {
        const index = this.indexes.get(name)!;
        const results = await index.searchFn(query);
        return results.map((r) => ({
          indexName: name,
          text: r.text,
          score: r.score,
        }));
      });

    const nestedResults = await Promise.all(searchPromises);
    const flatResults = nestedResults
      .flat()
      .sort((a, b) => b.score - a.score);

    return {
      results: flatResults,
      routing,
      totalResults: flatResults.length,
    };
  }
}
