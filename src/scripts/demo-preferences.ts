// ============================================
// Chapter 69: Implicit Preference Learning Demo
// File: src/scripts/demo-preferences.ts
// ============================================
//
// Demonstrates how agents learn user preferences by observing
// edits and rejections rather than explicit ratings.
//
// Usage: npx tsx src/scripts/demo-preferences.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import { PreferenceLearner } from "../mastra/orchestration/preference-learner.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 69: Implicit Preference Learning");
  console.log("  Learning from User Edits");
  console.log("═══════════════════════════════════════════\n");

  const learner = new PreferenceLearner();

  // --- Record edit history ---
  console.log("🔹 Recording Edit History\n");

  const edits = [
    {
      original:
        "We are delighted to announce our latest product offering, " +
        "a comprehensive morning wellness routine designed to optimize your daily health outcomes. " +
        "This scientifically-formulated approach leverages cutting-edge nutritional research.",
      edited:
        "hey fam! just dropped our new morning wellness routine and honestly it's a game changer. " +
        "backed by real science, made for real people.",
      type: "modified" as const,
      label: "Formal long caption -> casual short",
    },
    {
      original:
        "Start your Monday with intention. Plan your meals, schedule your workouts, " +
        "and set your goals for the week ahead. Consistency is the key to transformation.",
      edited:
        "Start your Monday with intention! Plan your meals, schedule your workouts, " +
        "and crush your goals this week. Consistency is everything. " +
        "Who's with me? Drop a comment below!",
      type: "modified" as const,
      label: "No emojis -> user added emojis and CTA",
    },
    {
      original:
        "Morning stretch routine for flexibility and strength. " +
        "#FitLife #MorningRoutine #Stretching #Flexibility #Wellness #HealthyHabits #FitnessGoals",
      edited:
        "Morning stretch routine for flexibility and strength. " +
        "#FitLife #MorningRoutine #Stretching #Flexibility",
      type: "modified" as const,
      label: "7 hashtags -> user removed 3",
    },
    {
      original:
        "Our Q3 engagement metrics demonstrate a significant upward trajectory. " +
        "The implementation of our revised content strategy has yielded measurable ROI " +
        "across all primary social media verticals.",
      edited:
        "We're seeing awesome engagement growth this quarter! " +
        "Our new content strategy is really working across all our social channels.",
      type: "modified" as const,
      label: "Corporate jargon -> informal rewrite",
    },
    {
      original:
        "Quick 5-minute ab workout you can do anywhere. Save this for later! " +
        "#FitLife #QuickWorkout #AbWorkout",
      edited:
        "Quick 5-minute ab workout you can do anywhere. Save this for later! " +
        "#FitLife #QuickWorkout #AbWorkout",
      type: "accepted" as const,
      label: "Accepted as-is (positive signal)",
    },
  ];

  for (const edit of edits) {
    const record = learner.recordEdit(edit.original, edit.edited, edit.type);
    console.log(`  📝 ${record.id}: ${edit.label} [${edit.type}]`);
  }

  console.log(`\n  Total edits recorded: ${learner.getEditHistory().length}\n`);

  // --- Analyze edits ---
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Analyzing Edits for Preference Signals\n");

  const analyzerAgent = new Agent({
    id: "preference-analyzer",
    name: "Preference Analyzer",
    instructions:
      "You analyze user edits to social media content to identify latent preferences. " +
      "Compare original agent output with user-edited versions to find consistent patterns. " +
      "Focus on tone, length, formality, emoji usage, hashtag count, and vocabulary style.",
    model: getModel("structured"),
  });

  const preferences = await learner.analyzeEdits(analyzerAgent);

  console.log("  📊 Learned Preference Signals:\n");
  for (const signal of preferences.signals) {
    const bar = "█".repeat(Math.round(signal.strength * 10));
    const empty = "░".repeat(10 - Math.round(signal.strength * 10));
    console.log(`    ${signal.dimension}`);
    console.log(`      Direction: ${signal.direction}`);
    console.log(`      Confidence: [${bar}${empty}] ${(signal.strength * 100).toFixed(0)}%`);
    console.log(`      Evidence: ${signal.evidenceCount} edits\n`);
  }

  // --- Show prompt injection ---
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Generated Prompt Injection\n");
  console.log("  This text gets injected into future agent system prompts:\n");
  console.log(`  ┌─────────────────────────────────────────┐`);
  for (const line of preferences.promptInjection.split("\n")) {
    console.log(`  │ ${line.padEnd(39)} │`);
  }
  console.log(`  └─────────────────────────────────────────┘\n`);

  console.log("  ✅ Preferences learned from edits, not explicit ratings.");
  console.log("  ✅ Revealed preference outperforms stated preference by 20-30%.");
  console.log("  ✅ Prompt injection adapts future outputs automatically.\n");
}

main().catch(console.error);
