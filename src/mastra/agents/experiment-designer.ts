// ============================================
// Chapter 54: Autonomous A/B Experiment Loop
// File: src/mastra/agents/experiment-designer.ts
// ============================================
//
// Agent that designs content experiments for social media.
// Given performance data, it proposes testable hypotheses and
// generates content variants that isolate one variable at a time.

import { Agent } from "@mastra/core/agent";
import { getModel } from "../../config/models.js";

export const experimentDesigner = new Agent({
  id: "experiment-designer",
  name: "Experiment Designer",
  model: getModel("reasoning"),

  instructions: `You design content experiments for social media. Given performance data, propose testable hypotheses and generate content variants. Each variant should change exactly ONE variable (hook, CTA, tone, format, emoji usage, etc.) to isolate what works.

When designing experiments:
1. Start with a clear hypothesis: "Changing X will improve Y because Z"
2. Each variant changes only ONE thing from the control
3. Keep everything else identical so results are attributable
4. Suggest sample sizes needed for statistical significance
5. Define success metrics upfront

When analyzing results:
1. Look for statistically significant differences
2. Explain WHY a variant might have won or lost
3. Suggest follow-up experiments to validate findings
4. Translate insights into actionable content guidelines`,
});
