// ============================================
// Chapter 60: Agent Voting / Consensus
// File: src/mastra/orchestration/voting.ts
// ============================================
//
// Multiple agents independently generate answers. A scoring function
// picks the best. Research: majority voting improves reasoning 13.2%.
//
// KEY CONCEPTS:
// 1. Independent generation — N parallel calls, same prompt
// 2. Score-based selection — eval scorer picks the winner
// 3. Confidence signal — spread between top and median scores
// 4. Configurable N — more agents = better quality, higher cost

import { Agent } from "@mastra/core/agent";

export interface VoteCandidate {
  agentId: string;
  response: string;
  score: number;
}

export interface VotingResult {
  winner: VoteCandidate;
  candidates: VoteCandidate[];
  confidence: number; // spread between winner and median
  totalCandidates: number;
  scoringMethod: string;
}

export interface VotingConfig {
  instances?: number; // default 3
  scoreFn?: (response: string, prompt: string) => Promise<number>;
}

/**
 * Default scoring heuristic for social media content.
 *
 * Rewards: ideal length, hashtag presence, sentence variety, question hooks.
 * Returns 0-100.
 */
async function defaultScorer(
  response: string,
  _prompt: string,
): Promise<number> {
  let score = 0;

  // Length scoring: sweet spot 100-500 chars
  const len = response.length;
  if (len >= 100 && len <= 500) score += 30;
  else if (len >= 50 && len <= 800) score += 20;
  else if (len > 0) score += 10;

  // Hashtag presence (valuable for social media)
  const hashtags = (response.match(/#\w+/g) ?? []).length;
  score += Math.min(hashtags * 5, 20);

  // Sentence variety — more unique sentence lengths = better
  const sentences = response.split(/[.!?]+/).filter((s) => s.trim().length > 0);
  const uniqueLengths = new Set(sentences.map((s) => Math.round(s.length / 10)));
  score += Math.min(uniqueLengths.size * 5, 20);

  // Hook detection — questions or exclamations in first line
  const firstLine = response.split("\n")[0] ?? "";
  if (firstLine.includes("?") || firstLine.includes("!")) score += 15;

  // Call to action keywords
  const ctaWords = ["comment", "share", "follow", "link", "tap", "click", "join", "try"];
  const hasCta = ctaWords.some((w) => response.toLowerCase().includes(w));
  if (hasCta) score += 15;

  return Math.min(score, 100);
}

/** Get median value from a sorted array of numbers. */
function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0
    ? (sorted[mid - 1]! + sorted[mid]!) / 2
    : sorted[mid]!;
}

/**
 * Run N parallel agent generations, score each, pick the winner.
 */
export async function voteOnResponse(
  prompt: string,
  agent: Agent,
  config?: VotingConfig,
): Promise<VotingResult> {
  const instances = config?.instances ?? 3;
  const scoreFn = config?.scoreFn ?? defaultScorer;
  const scoringMethod = config?.scoreFn ? "custom" : "default-heuristic";

  // Generate N responses in parallel
  const responses = await Promise.all(
    Array.from({ length: instances }, () => agent.generate(prompt)),
  );

  // Score each response
  const candidates: VoteCandidate[] = await Promise.all(
    responses.map(async (res, i) => ({
      agentId: `${agent.name}-instance-${i + 1}`,
      response: res.text ?? "",
      score: await scoreFn(res.text ?? "", prompt),
    })),
  );

  // Sort by score descending
  candidates.sort((a, b) => b.score - a.score);

  const winner = candidates[0]!;
  const medianScore = median(candidates.map((c) => c.score));
  const confidence =
    winner.score > 0 ? (winner.score - medianScore) / winner.score : 0;

  return {
    winner,
    candidates,
    confidence: Math.round(confidence * 100) / 100,
    totalCandidates: candidates.length,
    scoringMethod,
  };
}
