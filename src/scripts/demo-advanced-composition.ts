// ============================================
// Chapter 100: Advanced Composition Patterns Demo
// File: src/scripts/demo-advanced-composition.ts
// ============================================
//
// Demonstrates map-reduce, decorator, and circuit patterns
// for composing agents into complex systems.
//
// Usage: npx tsx src/scripts/demo-advanced-composition.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import {
  mapReduce,
  decorateAgent,
  circuit,
} from "../mastra/orchestration/advanced-composition.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 100: Advanced Composition Patterns");
  console.log("  Map-Reduce, Decorator, Circuit");
  console.log("═══════════════════════════════════════════\n");

  // ── Shared agents ─────────────────────────────────────────

  const trendAnalyst = new Agent({
    id: "trend-analyst",
    name: "Trend Analyst",
    instructions:
      "You analyze social media trends from a data perspective. Focus on metrics, growth rates, and platform algorithms. Keep analysis under 100 words.",
    model: getModel("fast"),
  });

  const culturalAnalyst = new Agent({
    id: "cultural-analyst",
    name: "Cultural Analyst",
    instructions:
      "You analyze trends from a cultural and societal perspective. Focus on why trends resonate with audiences and their deeper meaning. Keep analysis under 100 words.",
    model: getModel("fast"),
  });

  const businessAnalyst = new Agent({
    id: "business-analyst",
    name: "Business Analyst",
    instructions:
      "You analyze trends from a business and monetization perspective. Focus on revenue opportunities, brand positioning, and competitive advantage. Keep analysis under 100 words.",
    model: getModel("fast"),
  });

  const synthesizer = new Agent({
    id: "synthesizer",
    name: "Synthesizer",
    instructions:
      "You synthesize multiple perspectives into a single cohesive analysis. Highlight key agreements and unique insights from each perspective. Be concise (under 150 words).",
    model: getModel("quality"),
  });

  // ── 1. Map-Reduce ────────────────────────────────────────

  console.log("1. MAP-REDUCE: 3 analysts examine a trend, synthesizer combines\n");

  const mrResult = await mapReduce(
    "Analyze the trend of AI-generated content flooding social media in 2026. What does it mean for brands?",
    [trendAnalyst, culturalAnalyst, businessAnalyst],
    synthesizer,
  );

  console.log(`   Total map agents: ${mrResult.totalAgents}\n`);
  for (const mapped of mrResult.mappedOutputs) {
    console.log(`   [${mapped.agentId}]:`);
    console.log(`   ${mapped.output.slice(0, 120)}...\n`);
  }
  console.log("   [REDUCED OUTPUT]:");
  console.log(`   ${mrResult.reducedOutput.slice(0, 200)}...\n`);

  // ── 2. Decorator ──────────────────────────────────────────

  console.log("═══════════════════════════════════════════");
  console.log("2. DECORATOR: Wrap copywriter with brand context + disclaimer\n");

  const copywriter = new Agent({
    id: "decorated-copywriter",
    name: "Decorated Copywriter",
    instructions:
      "Write a short Instagram caption (under 100 words) based on the provided brief.",
    model: getModel("fast"),
  });

  const decoratedWrite = decorateAgent(copywriter, {
    before: async (input) => {
      const brandContext = [
        "BRAND CONTEXT: EcoWear is a sustainable fashion brand targeting Gen-Z.",
        "Tone: casual, optimistic, eco-conscious. Never use greenwashing language.",
        "",
        "BRIEF:",
        input,
      ].join("\n");
      console.log("   [before] Injected brand context");
      return brandContext;
    },
    after: async (output) => {
      const withDisclaimer = output + "\n\n---\nThis post was crafted with AI assistance.";
      console.log("   [after] Added AI disclaimer");
      return withDisclaimer;
    },
    onError: async (error) => {
      console.log(`   [onError] Caught: ${error.message}`);
      return "We're experiencing issues. Please try again later.";
    },
  });

  const decoratedOutput = await decoratedWrite(
    "Write a caption about our new recycled ocean plastic sneaker line launching this week.",
  );
  console.log(`\n   Output:\n   ${decoratedOutput.slice(0, 200)}...\n`);

  // ── 3. Circuit ────────────────────────────────────────────

  console.log("═══════════════════════════════════════════");
  console.log("3. CIRCUIT: Research -> conditional branch on competition\n");

  const researcher = new Agent({
    id: "circuit-researcher",
    name: "Circuit Researcher",
    instructions:
      "Research the given topic briefly (under 80 words). If competitors are relevant, mention them by name.",
    model: getModel("fast"),
  });

  const competitiveAnalyst = new Agent({
    id: "competitive-analyst",
    name: "Competitive Analyst",
    instructions:
      "Given a research summary that mentions competitors, provide a competitive analysis with positioning recommendations. Keep it under 100 words.",
    model: getModel("fast"),
  });

  const contentCreator = new Agent({
    id: "circuit-creator",
    name: "Content Creator",
    instructions:
      "Turn the given analysis into a short social media content plan (3-5 post ideas). Keep it under 100 words.",
    model: getModel("fast"),
  });

  const circuitFn = circuit([
    {
      agent: researcher,
      condition: (output) => {
        // If mentions competition keywords, branch to competitive analysis
        const hasCompetition = /competitor|rival|compete|vs\b|versus/i.test(output);
        console.log(`   [condition] Competition mentioned: ${hasCompetition}`);
        return !hasCompetition; // return false to trigger branch
      },
      branchAgent: competitiveAnalyst,
    },
    {
      agent: contentCreator,
    },
  ]);

  const circuitResult = await circuitFn(
    "Research the sustainable sneaker market and key players like Allbirds and Veja.",
  );

  console.log(`\n   Path taken: ${circuitResult.path.join(" -> ")}`);
  console.log(`   Output: ${circuitResult.output.slice(0, 200)}...\n`);

  console.log("Done.");
}

main().catch(console.error);
