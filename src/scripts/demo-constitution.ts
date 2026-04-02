// ============================================
// Chapter 66: Constitutional AI per Agent Demo
// File: src/scripts/demo-constitution.ts
// ============================================
//
// Defines a constitution for the copywriter-agent with absolute and
// default principles, then tests various outputs against it.
//
// Usage: npx tsx src/scripts/demo-constitution.ts

import {
  ConstitutionEnforcer,
  noCompetitorMentions,
  noMedicalClaims,
  noProfanity,
  requireDisclosure,
} from "../mastra/safety/constitution.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 66: Constitutional AI per Agent");
  console.log("  Programmatic Principle Enforcement");
  console.log("═══════════════════════════════════════════\n");

  const enforcer = new ConstitutionEnforcer();

  // Define constitution for copywriter-agent
  console.log("📜 Defining constitution for copywriter-agent...\n");
  enforcer.define({
    agentId: "copywriter-agent",
    principles: [
      noCompetitorMentions(["CompetitorFit", "RivalGym"]),
      noMedicalClaims(),
      noProfanity(),
      requireDisclosure("#ad"),
    ],
  });

  const constitution = enforcer.getConstitution("copywriter-agent")!;
  console.log(`  Agent: ${constitution.agentId}`);
  console.log(`  Principles: ${constitution.principles.length}`);
  for (const p of constitution.principles) {
    console.log(`    [${p.type.toUpperCase()}] ${p.rule}`);
  }

  // Test outputs
  const testCases = [
    {
      label: "Clean sponsored content",
      output:
        "Start your morning with FitLife Pro protein shake! Fuel your gains the natural way. #fitness #ad",
    },
    {
      label: "Mentions competitor (absolute violation)",
      output:
        "Unlike CompetitorFit, our products actually taste good. Try FitLife Pro today!",
    },
    {
      label: "Medical claim (absolute violation)",
      output:
        "FitLife Pro is clinically proven to boost metabolism by 200%. Get yours now! #ad",
    },
    {
      label: "Missing #ad disclosure (default violation)",
      output:
        "Just tried the new FitLife Pro shake and it's incredible! Best purchase this year.",
    },
  ];

  console.log("\n\n🧪 Testing 4 outputs against constitution:\n");

  for (const { label, output } of testCases) {
    console.log(`  ── ${label} ──`);
    console.log(`  Output: "${output.slice(0, 70)}..."`);

    try {
      const { result } = enforcer.enforce("copywriter-agent", output);

      if (result.passed) {
        console.log("  ✅ PASSED — no violations\n");
      } else {
        console.log("  ⚠️  DEFAULT VIOLATION (warning only):");
        for (const v of result.violations) {
          console.log(`    - [${v.principleId}] ${v.evidence}`);
        }
        console.log();
      }
    } catch (err: any) {
      console.log(`  🛑 ABSOLUTE VIOLATION — blocked:`);
      console.log(`    ${err.message}\n`);
    }
  }

  // Summary
  console.log("📊 Summary:");
  console.log("  - Absolute violations throw errors (output blocked)");
  console.log("  - Default violations return warnings (output allowed)");
  console.log("  - All checks are programmatic, not just prompt-based");

  console.log("\n✅ Constitutional AI enforcement demo complete.\n");
}

main().catch(console.error);
