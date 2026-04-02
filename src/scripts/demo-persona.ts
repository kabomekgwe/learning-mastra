// ============================================
// Chapter 47: Persona Consistency Demo
// File: src/scripts/demo-persona.ts
// ============================================
//
// Demonstrates persona-consistent writing and drift detection.
// Generates content with and without persona injection, then
// compares drift scores to show how persona prompts prevent drift.
//
// Usage: npx tsx src/scripts/demo-persona.ts

import { personaWriter } from "../mastra/agents/persona-writer.js";
import {
  loadPersona,
  buildPersonaPrompt,
} from "../mastra/tools/persona-manager.js";
import { detectDrift } from "../mastra/tools/persona-drift-detector.js";

const BRAND_ID = "fitlife";

const PROMPTS = [
  "Write an Instagram caption about morning workouts",
  "Write a tweet about healthy meal prep",
  "Write a LinkedIn post about work-life balance",
];

interface PostResult {
  prompt: string;
  content: string;
  driftScore: number;
  aligned: boolean;
  violations: string[];
}

async function generatePost(
  prompt: string,
  personaPrompt: string | null,
): Promise<string> {
  const message = personaPrompt
    ? `${personaPrompt}\n\n${prompt}`
    : prompt;

  const result = await personaWriter.generate(message);
  return result.text;
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 47: Persona Consistency Demo");
  console.log("  Anti-Drift System");
  console.log("═══════════════════════════════════════════\n");

  // --- Load persona ---
  const persona = loadPersona(BRAND_ID);
  if (!persona) {
    console.log(`  ❌ Persona "${BRAND_ID}" not found`);
    return;
  }

  console.log(`  🎭 Brand:     ${persona.brandName}`);
  console.log(`  🎵 Tone:      ${persona.voiceTone}`);
  console.log(`  🎯 Audience:  ${persona.targetAudience}`);
  console.log(`  📌 Pillars:   ${persona.contentPillars.join(", ")}`);
  console.log(`  ✅ Vocab:     ${persona.vocabulary.slice(0, 4).join(", ")}...`);
  console.log(`  🚫 Forbidden: ${persona.forbidden.slice(0, 4).join(", ")}...`);
  console.log("");

  const personaPrompt = buildPersonaPrompt(persona);

  // --- Generate with persona ---
  console.log("━━━ Generating WITH Persona ━━━\n");

  const withPersona: PostResult[] = [];

  for (const prompt of PROMPTS) {
    console.log(`  📝 Prompt: ${prompt}`);
    const content = await generatePost(prompt, personaPrompt);
    const drift = await detectDrift(content, BRAND_ID);

    withPersona.push({ prompt, content, ...drift });

    console.log(`  📄 Content: ${content.slice(0, 120)}...`);
    console.log(`  📊 Drift:   ${drift.driftScore.toFixed(2)} | Aligned: ${drift.aligned}`);
    if (drift.violations.length > 0) {
      console.log(`  ⚠️  Violations: ${drift.violations.join("; ")}`);
    }
    console.log("");
  }

  // --- Generate WITHOUT persona ---
  console.log("━━━ Generating WITHOUT Persona (expect drift) ━━━\n");

  const driftPrompt = "Write an Instagram caption about morning workouts";
  console.log(`  📝 Prompt: ${driftPrompt}`);

  const driftContent = await generatePost(driftPrompt, null);
  const driftResult = await detectDrift(driftContent, BRAND_ID);

  console.log(`  📄 Content: ${driftContent.slice(0, 120)}...`);
  console.log(`  📊 Drift:   ${driftResult.driftScore.toFixed(2)} | Aligned: ${driftResult.aligned}`);
  if (driftResult.violations.length > 0) {
    console.log(`  ⚠️  Violations: ${driftResult.violations.join("; ")}`);
  }
  console.log("");

  // --- Comparison table ---
  console.log("━━━ Comparison ━━━\n");
  console.log("  ┌──────────────────────────────┬───────┬─────────┐");
  console.log("  │ Post                         │ Drift │ Aligned │");
  console.log("  ├──────────────────────────────┼───────┼─────────┤");

  for (const r of withPersona) {
    const label = r.prompt.slice(0, 28).padEnd(28);
    const score = r.driftScore.toFixed(2).padStart(5);
    const aligned = r.aligned ? "  yes  " : "  NO   ";
    console.log(`  │ ${label} │${score} │${aligned}│`);
  }

  const noPersonaLabel = "(no persona) morning workout".padEnd(28);
  const noPersonaScore = driftResult.driftScore.toFixed(2).padStart(5);
  const noPersonaAligned = driftResult.aligned ? "  yes  " : "  NO   ";
  console.log(`  │ ${noPersonaLabel} │${noPersonaScore} │${noPersonaAligned}│`);

  console.log("  └──────────────────────────────┴───────┴─────────┘");

  const avgWithPersona =
    withPersona.reduce((s, r) => s + r.driftScore, 0) / withPersona.length;

  console.log("");
  console.log(`  📈 Avg drift WITH persona:    ${avgWithPersona.toFixed(2)}`);
  console.log(`  📉 Drift WITHOUT persona:     ${driftResult.driftScore.toFixed(2)}`);
  console.log("");

  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
