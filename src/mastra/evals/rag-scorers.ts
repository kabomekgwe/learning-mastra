// ============================================
// Chapter 95: RAG Evaluation
// File: src/mastra/evals/rag-scorers.ts
// ============================================
//
// Measure retrieval quality — not just generation quality.
// Are we finding the right chunks? Is the context relevant?
//
// KEY CONCEPTS:
// 1. Context relevance — are retrieved chunks relevant to the query?
// 2. Context precision — are high-ranked chunks more relevant?
// 3. Faithfulness — does the response stick to retrieved facts?
// 4. Answer coverage — does the response use all relevant retrieved info?

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

// ── Types ──────────────────────────────────────────────────

export interface RAGEvalInput {
  query: string;
  retrievedChunks: string[];
  generatedAnswer: string;
  groundTruth?: string;
}

export interface RAGEvalResult {
  contextRelevance: number;
  faithfulness: number;
  answerCoverage: number;
  overall: number;
  details: Record<string, string>;
}

// ── Structured output schemas ──────────────────────────────

const relevanceSchema = z.object({
  relevant: z.boolean().describe("Whether the chunk is relevant to the query"),
  score: z.number().describe("Relevance score from 0 to 1"),
});

const faithfulnessSchema = z.object({
  score: z.number().describe("Faithfulness score from 0 to 1"),
  reasoning: z.string().describe("Explanation of the score"),
});

const coverageSchema = z.object({
  score: z.number().describe("Coverage score from 0 to 1"),
  reasoning: z.string().describe("Explanation of the score"),
});

// ── Scorers ────────────────────────────────────────────────

/**
 * Score how relevant each retrieved chunk is to the query.
 * Returns average relevance across all chunks (0-1).
 */
export async function scoreContextRelevance(
  query: string,
  chunks: string[],
  agent: Agent
): Promise<number> {
  if (chunks.length === 0) return 0;

  let totalScore = 0;

  for (const chunk of chunks) {
    const prompt = `Is the following text chunk relevant to answering this query?\n\nQuery: "${query}"\n\nChunk: "${chunk}"\n\nRate relevance from 0 (completely irrelevant) to 1 (highly relevant).`;

    const result = await agent.generate(prompt, {
      structuredOutput: { schema: relevanceSchema },
    });

    totalScore += result.object.score;
  }

  return totalScore / chunks.length;
}

/**
 * Score whether the answer only contains information from the chunks.
 * High score = no hallucinated facts (0-1).
 */
export async function scoreFaithfulness(
  answer: string,
  chunks: string[],
  agent: Agent
): Promise<number> {
  const context = chunks.map((c, i) => `[${i + 1}] ${c}`).join("\n\n");

  const prompt = `Does this answer contain ONLY information that can be found in or reasonably inferred from the provided context? Score from 0 (heavy hallucination) to 1 (fully faithful).\n\nContext:\n${context}\n\nAnswer: "${answer}"`;

  const result = await agent.generate(prompt, {
    structuredOutput: { schema: faithfulnessSchema },
  });

  return result.object.score;
}

/**
 * Score whether the answer uses all relevant info from the chunks.
 * High score = no missed important information (0-1).
 */
export async function scoreAnswerCoverage(
  answer: string,
  chunks: string[],
  agent: Agent
): Promise<number> {
  const context = chunks.map((c, i) => `[${i + 1}] ${c}`).join("\n\n");

  const prompt = `Does this answer use all the relevant information from the provided context? Score from 0 (misses most info) to 1 (covers everything relevant).\n\nContext:\n${context}\n\nAnswer: "${answer}"`;

  const result = await agent.generate(prompt, {
    structuredOutput: { schema: coverageSchema },
  });

  return result.object.score;
}

/**
 * Run all RAG evaluation scorers and compute a weighted overall score.
 * Weights: relevance 0.4, faithfulness 0.4, coverage 0.2.
 */
export async function evaluateRAG(
  input: RAGEvalInput,
  agent: Agent
): Promise<RAGEvalResult> {
  const [contextRelevance, faithfulness, answerCoverage] = await Promise.all([
    scoreContextRelevance(input.query, input.retrievedChunks, agent),
    scoreFaithfulness(input.generatedAnswer, input.retrievedChunks, agent),
    scoreAnswerCoverage(input.generatedAnswer, input.retrievedChunks, agent),
  ]);

  const overall =
    contextRelevance * 0.4 + faithfulness * 0.4 + answerCoverage * 0.2;

  const details: Record<string, string> = {
    contextRelevance: `${(contextRelevance * 100).toFixed(0)}% — how relevant are the retrieved chunks`,
    faithfulness: `${(faithfulness * 100).toFixed(0)}% — does the answer stick to the facts`,
    answerCoverage: `${(answerCoverage * 100).toFixed(0)}% — does the answer use all relevant info`,
    overall: `${(overall * 100).toFixed(0)}% — weighted score (relevance 40%, faithfulness 40%, coverage 20%)`,
  };

  return { contextRelevance, faithfulness, answerCoverage, overall, details };
}
