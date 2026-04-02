// ============================================
// Chapter 57: Graceful Degradation Demo
// File: src/scripts/demo-degradation.ts
// ============================================
//
// Demonstrates graceful degradation: when optional capabilities fail,
// the system returns partial results instead of total failure.
//
// Usage: npx tsx src/scripts/demo-degradation.ts

import {
  DegradationPolicy,
  type Capability,
} from "../mastra/orchestration/graceful-degradation.js";

/** Simulated content generation (always succeeds). */
async function generateContent(): Promise<string> {
  return "Boost your fitness journey with our AI-powered workout planner! Personalized routines, real-time form feedback, and progress tracking — all in one app.";
}

/** Simulated hashtag research (can be toggled to fail). */
function createHashtagResearch(shouldFail: boolean): () => Promise<string> {
  return async () => {
    if (shouldFail) throw new Error("Hashtag API rate limited");
    return "#FitnessAI #WorkoutPlanner #AICoach #FitTech #HealthTech";
  };
}

/** Simulated trend analysis (can be toggled to fail). */
function createTrendAnalysis(shouldFail: boolean): () => Promise<string> {
  return async () => {
    if (shouldFail) throw new Error("Trend service unavailable");
    return "Trending: AI fitness apps up 34% YoY. Short-form video content drives 2.3x more engagement for fitness brands.";
  };
}

function buildCapabilities(
  hashtagFail: boolean,
  trendFail: boolean
): Capability[] {
  return [
    {
      name: "content_generation",
      fn: generateContent,
      required: true,
    },
    {
      name: "hashtag_research",
      fn: createHashtagResearch(hashtagFail),
      required: false,
      fallback: "#trending #content",
    },
    {
      name: "trend_analysis",
      fn: createTrendAnalysis(trendFail),
      required: false,
      fallback: "Trend data unavailable",
    },
  ];
}

async function runScenario(
  label: string,
  hashtagFail: boolean,
  trendFail: boolean
): Promise<void> {
  console.log(`\n━━━ ${label} ━━━\n`);

  const policy = new DegradationPolicy("content-team");
  const caps = buildCapabilities(hashtagFail, trendFail);
  for (const cap of caps) {
    policy.addCapability(cap);
  }

  const result = await policy.execute("Generate fitness content");

  console.log(`  📝 Response:\n  ${result.response.split("\n").join("\n  ")}`);
  console.log(`\n  🟢 Available: ${result.availableCapabilities.join(", ")}`);
  console.log(`  🔴 Failed:    ${result.failedCapabilities.join(", ") || "none"}`);
  console.log(`  ⚠️  Degraded:  ${result.degraded ? "YES" : "NO"}`);
  if (result.degradationNotice) {
    console.log(`  📢 Notice:    ${result.degradationNotice}`);
  }
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 57: Graceful Degradation Demo");
  console.log("  Partial Results Instead of Total Failure");
  console.log("═══════════════════════════════════════════");

  // Scenario 1: Everything works
  await runScenario("Scenario 1: All Capabilities Succeed", false, false);

  // Scenario 2: Hashtag research fails
  await runScenario("Scenario 2: Hashtag Research Fails", true, false);

  // Scenario 3: Both optional capabilities fail
  await runScenario("Scenario 3: Both Optional Capabilities Fail", true, true);

  console.log("\n✅ Graceful degradation demo complete.");
}

main().catch(console.error);
