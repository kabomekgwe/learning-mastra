// ============================================
// Chapter 44: Intent Router Demo
// File: src/scripts/demo-intent-router.ts
// ============================================
//
// Demonstrates automatic agent selection via intent classification.
// The intent router (fast model) classifies each message, then the
// appropriate specialist agent handles the actual request.
//
// Usage: npx tsx src/scripts/demo-intent-router.ts

import { intentRouter } from "../mastra/agents/intent-router.js";
import { mastra } from "../mastra/index.js";
import { z } from "zod";

const classificationSchema = z.object({
  intent: z.enum([
    "content_creation",
    "research",
    "analytics",
    "community",
    "influencer",
    "general",
  ]),
  confidence: z.number().min(0).max(1),
  reasoning: z.string(),
});

const INTENT_AGENT_MAP: Record<string, string> = {
  content_creation: "content-supervisor",
  research: "research-agent",
  analytics: "engagement-analyzer",
  community: "community-agent",
  influencer: "influencer-agent",
  general: "ask-agent",
};

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 44: Intent Router Demo");
  console.log("═══════════════════════════════════════════\n");

  // ─── Test messages covering every intent ───
  const testMessages = [
    "Write a viral Instagram caption about sustainable fashion",
    "What hashtags are trending for fitness content this week?",
    "How did our LinkedIn posts perform compared to last month?",
    "Someone left an angry comment about our shipping delays",
    "Find micro-influencers in the vegan food space with 10-50K followers",
    "Hello, what can you help me with?",
  ];

  const results: {
    message: string;
    intent: string;
    confidence: number;
    agent: string;
  }[] = [];

  for (const message of testMessages) {
    console.log("━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━");
    console.log(`  📝 Message: "${message}"\n`);

    // Step 1: Classify intent
    console.log("  🔍 Classifying intent...");
    const classification = await intentRouter.generate(message, {
      structuredOutput: { schema: classificationSchema },
    });

    let { intent, confidence, reasoning } = classification.object;
    console.log(`     Intent:     ${intent}`);
    console.log(`     Confidence: ${(confidence * 100).toFixed(0)}%`);
    console.log(`     Reasoning:  ${reasoning}`);

    // Step 2: Fallback if low confidence
    if (confidence < 0.6) {
      console.log("  ⚠️  Low confidence — falling back to general agent");
      intent = "general";
    }

    // Step 3: Route to specialist
    const agentId = INTENT_AGENT_MAP[intent] ?? "ask-agent";
    const targetAgent = mastra.getAgent(agentId as any);
    console.log(`\n  🤖 Routing to: ${targetAgent.name} (${agentId})`);

    const response = await targetAgent.generate(message);
    const preview = response.text.slice(0, 120).replace(/\n/g, " ");
    console.log(`  💬 Response:   "${preview}..."\n`);

    results.push({
      message: message.slice(0, 50),
      intent,
      confidence,
      agent: agentId,
    });
  }

  // ─── Summary table ───
  console.log("═══════════════════════════════════════════");
  console.log("  📊 Classification Summary");
  console.log("═══════════════════════════════════════════\n");

  console.log(
    "  Message".padEnd(54) +
      "Intent".padEnd(20) +
      "Conf".padEnd(8) +
      "Agent"
  );
  console.log("  " + "─".repeat(90));

  for (const r of results) {
    console.log(
      `  ${r.message.padEnd(52)}${r.intent.padEnd(20)}${(r.confidence * 100).toFixed(0).padStart(3)}%    ${r.agent}`
    );
  }

  console.log("\n═══════════════════════════════════════════");
  console.log("  Intent Router Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
