// ============================================
// Chapter 53: Episodic Memory Consolidation
// File: src/mastra/tools/episode-logger.ts
// ============================================
//
// Tool that lets agents log episodes for later consolidation.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { EpisodicMemory } from "../memory/consolidation.js";

/** Shared episodic memory instance used by the tool. */
const sharedMemory = new EpisodicMemory();

export { sharedMemory };

export const episodeLoggerTool = createTool({
  id: "log-episode",
  description:
    "Log an episode recording what task was attempted, the approach taken, the outcome, and feedback for future learning.",

  inputSchema: z.object({
    task: z.string().describe("What was the task"),
    approach: z.string().describe("How the task was approached"),
    outcome: z.string().describe("What was the result"),
    feedback: z.string().describe("Qualitative feedback on the result"),
    score: z.number().min(1).max(10).describe("Quality score 1-10"),
  }),

  outputSchema: z.object({
    episodeId: z.string(),
    recorded: z.boolean(),
  }),

  execute: async ({ task, approach, outcome, feedback, score }) => {
    const episode = sharedMemory.record({
      task,
      approach,
      outcome,
      feedback,
      score,
    });
    return { episodeId: episode.id, recorded: true };
  },
});
