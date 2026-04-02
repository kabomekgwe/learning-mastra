// ============================================
// Chapter 75: Synthetic Persona Simulation Demo
// File: src/scripts/demo-persona-sim.ts
// ============================================
//
// Demonstrates AI-driven persona simulation to predict content
// reception across different audience segments.
//
// Usage: npx tsx src/scripts/demo-persona-sim.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import {
  PersonaSimulator,
  DEFAULT_PERSONAS,
  type SimulationResult,
} from "../mastra/orchestration/persona-simulator.js";

function printResult(label: string, result: SimulationResult): void {
  console.log(`\n--- ${label} ---`);
  console.log(`Content: "${result.content.slice(0, 80)}..."`);
  console.log("");

  for (const r of result.reactions) {
    const icon = r.wouldEngage ? "[ENGAGE]" : "[SKIP]";
    console.log(`  ${r.personaName} ${icon}`);
    console.log(`    Type: ${r.engagementType} | Sentiment: ${r.sentiment} | Score: ${r.score}/10`);
    console.log(`    Reasoning: ${r.reasoning}`);
  }

  console.log("");
  console.log(`  Average Score:          ${result.averageScore}/10`);
  console.log(`  Engagement Prediction:  ${(result.engagementPrediction * 100).toFixed(0)}%`);
  console.log(`  Top Insight:            ${result.topInsight}`);
  console.log(`  Recommendation:         ${result.recommendation}`);
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 75: Synthetic Persona Simulation Demo");
  console.log("  Virtual Focus Groups for Content Testing");
  console.log("===========================================\n");

  const evaluator = new Agent({
    id: "persona-evaluator",
    name: "Persona Evaluator",
    instructions:
      "You role-play as different social media user personas. " +
      "React to content authentically based on the persona's demographics, " +
      "interests, values, and social behavior patterns. " +
      "Be honest — not every persona will like every piece of content.",
    model: getModel("structured"),
  });

  const simulator = new PersonaSimulator(evaluator);

  console.log("Loading default personas:");
  for (const persona of DEFAULT_PERSONAS) {
    simulator.addPersona(persona);
    console.log(`  - ${persona.name} (${persona.age}, ${persona.tonePref})`);
  }

  // Test 1: Casual TikTok caption
  const tiktokContent =
    "bestie ur not gonna believe this but we just dropped the WILDEST protein " +
    "shake flavor and its literally giving main character energy no cap " +
    "who wants to try it first?? drop a comment below";

  console.log("\n[Test 1] Casual TikTok caption with slang and emojis...");
  const result1 = await simulator.simulate(tiktokContent);
  printResult("TikTok Caption", result1);

  // Test 2: Professional LinkedIn post
  const linkedinContent =
    "In Q3 2025, our data showed that brands prioritizing authentic storytelling " +
    "over polished ads saw 47% higher engagement rates across platforms. " +
    "The takeaway? Your audience craves real stories, not perfect ones. " +
    "Here are 3 strategies we used to pivot our content approach and the " +
    "measurable results that followed.";

  console.log("\n[Test 2] Professional LinkedIn post about industry trends...");
  const result2 = await simulator.simulate(linkedinContent);
  printResult("LinkedIn Post", result2);

  console.log("\n=== Simulation Complete ===");
}

main().catch(console.error);
