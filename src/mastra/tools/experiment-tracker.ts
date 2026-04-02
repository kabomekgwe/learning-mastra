// ============================================
// Chapter 54: Autonomous A/B Experiment Loop
// File: src/mastra/tools/experiment-tracker.ts
// ============================================
//
// Tool for recording and querying A/B experiment metrics.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";
import { ABExperiment } from "../orchestration/ab-experiment.js";

/** Shared experiments registry. */
const experiments: Map<string, ABExperiment> = new Map();

export { experiments };

export const experimentTrackerTool = createTool({
  id: "experiment-tracker",
  description:
    "Record engagement metrics for an A/B experiment variant. Tracks impressions and engagements to determine which content variant performs best.",

  inputSchema: z.object({
    experimentId: z.string().describe("The experiment to record metrics for"),
    variantId: z.string().describe("The variant that received engagement"),
    impressions: z.number().describe("Number of impressions in this batch"),
    engagements: z.number().describe("Number of engagements in this batch"),
  }),

  outputSchema: z.object({
    recorded: z.boolean(),
    currentRate: z.number(),
  }),

  execute: async ({ experimentId, variantId, impressions, engagements }) => {
    const experiment = experiments.get(experimentId);
    if (!experiment) {
      return { recorded: false, currentRate: 0 };
    }

    experiment.recordMetric(variantId, impressions, engagements);
    return {
      recorded: true,
      currentRate: impressions > 0 ? engagements / impressions : 0,
    };
  },
});
