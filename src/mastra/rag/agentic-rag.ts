// ============================================
// Chapter 93: Agentic RAG - Agent-Controlled Retrieval
// File: src/mastra/rag/agentic-rag.ts
// ============================================
//
// The agent decides WHEN and WHAT to retrieve, rather than
// always retrieving. Reduces noise and improves relevance.
//
// KEY CONCEPTS:
// 1. Retrieval decision — agent evaluates if retrieval is needed
// 2. Query formulation — agent crafts the optimal search query
// 3. Result evaluation — agent judges if results are sufficient
// 4. Iterative retrieval — search again with refined query if needed

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

// ── Types ──────────────────────────────────────────────────

export interface RetrievalDecision {
  shouldRetrieve: boolean;
  reasoning: string;
  suggestedQuery?: string;
  targetIndex?: string;
}

export interface AgenticRAGResult {
  finalResponse: string;
  retrievalDecisions: RetrievalDecision[];
  retrievedChunks: string[];
  iterationCount: number;
  usedRetrieval: boolean;
}

export interface RAGConfig {
  decisionAgent: Agent;
  responseAgent: Agent;
  searchFn: (query: string) => Promise<string[]>;
  maxIterations?: number;
}

// ── Structured output schemas ──────────────────────────────

const retrievalDecisionSchema = z.object({
  shouldRetrieve: z
    .boolean()
    .describe("Whether external knowledge retrieval is needed"),
  reasoning: z.string().describe("Why retrieval is or is not needed"),
  suggestedQuery: z
    .string()
    .optional()
    .describe("The search query to use if retrieval is needed"),
});

const sufficiencySchema = z.object({
  sufficient: z
    .boolean()
    .describe("Whether the retrieved results are sufficient to answer"),
  reasoning: z.string().describe("Why the results are or are not sufficient"),
  refinedQuery: z
    .string()
    .optional()
    .describe("A better search query if results are insufficient"),
});

// ── Agentic RAG ────────────────────────────────────────────

/**
 * Agent-controlled retrieval: the agent decides whether to search,
 * what to search for, and whether results are good enough.
 */
export async function agenticRAG(
  input: string,
  config: RAGConfig
): Promise<AgenticRAGResult> {
  const { decisionAgent, responseAgent, searchFn } = config;
  const maxIterations = config.maxIterations ?? 2;

  const decisions: RetrievalDecision[] = [];
  const allChunks: string[] = [];

  // Step 1: Ask decision agent if retrieval is needed
  const decisionPrompt = `Given this question, do you need to search external knowledge to answer accurately? Only say yes if the question requires domain-specific information you might not have.\n\nQuestion: ${input}`;

  const decisionResult = await decisionAgent.generate(decisionPrompt, {
    structuredOutput: { schema: retrievalDecisionSchema },
  });

  const initialDecision = decisionResult.object;
  decisions.push({
    shouldRetrieve: initialDecision.shouldRetrieve,
    reasoning: initialDecision.reasoning,
    suggestedQuery: initialDecision.suggestedQuery,
  });

  // Step 2: If no retrieval needed, respond directly
  if (!initialDecision.shouldRetrieve) {
    const directResult = await responseAgent.generate(input);
    return {
      finalResponse: directResult.text,
      retrievalDecisions: decisions,
      retrievedChunks: [],
      iterationCount: 0,
      usedRetrieval: false,
    };
  }

  // Step 3: Iterative retrieval
  let currentQuery = initialDecision.suggestedQuery ?? input;

  for (let iteration = 0; iteration < maxIterations; iteration++) {
    const chunks = await searchFn(currentQuery);
    allChunks.push(...chunks);

    // Ask decision agent if results are sufficient
    const sufficiencyPrompt = `Original question: ${input}\n\nSearch query used: "${currentQuery}"\n\nRetrieved results:\n${chunks.map((c, i) => `[${i + 1}] ${c}`).join("\n\n")}\n\nAre these results sufficient to answer the original question accurately?`;

    const sufficiencyResult = await decisionAgent.generate(sufficiencyPrompt, {
      structuredOutput: { schema: sufficiencySchema },
    });

    const sufficiency = sufficiencyResult.object;

    if (sufficiency.sufficient || iteration === maxIterations - 1) {
      break;
    }

    // Refine and try again
    currentQuery = sufficiency.refinedQuery ?? currentQuery;
    decisions.push({
      shouldRetrieve: true,
      reasoning: sufficiency.reasoning,
      suggestedQuery: currentQuery,
    });
  }

  // Step 4: Generate final response with context
  const contextBlock = allChunks
    .map((c, i) => `[Source ${i + 1}] ${c}`)
    .join("\n\n");

  const responsePrompt = `Answer the following question using ONLY the provided context. If the context doesn't contain enough information, say so.\n\nContext:\n${contextBlock}\n\nQuestion: ${input}`;

  const finalResult = await responseAgent.generate(responsePrompt);

  return {
    finalResponse: finalResult.text,
    retrievalDecisions: decisions,
    retrievedChunks: allChunks,
    iterationCount: decisions.length,
    usedRetrieval: true,
  };
}
