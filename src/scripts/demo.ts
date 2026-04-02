// ============================================
// Chapter 30: Capstone - End-to-End Demo
// File: src/scripts/demo.ts
// ============================================
//
// Automated end-to-end demo of the complete SaaS.
// Creates brands, generates content, runs analytics.
//
// Usage: npx tsx src/scripts/demo.ts

import { mastra } from "../mastra/index.js";

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Social Media AI Agency SaaS - Full Demo");
  console.log("═══════════════════════════════════════════\n");

  // ─── 1. Content Generation ───
  console.log("━━━ 1. Content Generation ━━━\n");

  const platforms = ["instagram", "twitter", "linkedin", "tiktok"] as const;
  const topic = "AI-powered fitness coaching for 2025";

  for (const platform of platforms) {
    console.log(`  ${platform.toUpperCase()}:`);
    const workflow = mastra.getWorkflow("content-factory");
    const run = await workflow.createRun();
    const result = await run.start({ inputData: { platform, topic } });

    if (result.status === "success") {
      const r = result.result;
      console.log(`    ✅ ${r.contentType} | Quality: ${r.qualityScore}/10 | Iterations: ${r.iteration}`);
      console.log(`    "${r.draft.slice(0, 80)}..."\n`);
    } else {
      console.log(`    ❌ ${result.status}\n`);
    }
  }

  // ─── 2. Multi-Agent Team ───
  console.log("━━━ 2. Multi-Agent Content Team ━━━\n");

  const supervisor = mastra.getAgent("content-supervisor");
  console.log("  Delegating to copywriter, hashtag researcher, and reviewer...");
  const teamResult = await supervisor.generate(
    "Create an Instagram carousel about morning meditation for busy professionals. Include hashtags and a review."
  );
  console.log(`  ✅ Team output: "${teamResult.text.slice(0, 150)}..."\n`);

  // ─── 3. Community Management ───
  console.log("━━━ 3. Community Auto-Reply ━━━\n");

  const communityAgent = mastra.getAgent("community-agent");
  const messages = [
    "Love this workout! How often should I do it?",
    "Your app crashed and I lost my progress!",
    "Want to collaborate? I have 50K followers.",
  ];

  for (const msg of messages) {
    const reply = await communityAgent.generate(
      `Respond to this Instagram comment: "${msg}"`
    );
    console.log(`  📩 "${msg.slice(0, 50)}..."`);
    console.log(`  🤖 "${reply.text.slice(0, 100)}..."\n`);
  }

  // ─── 4. Analytics Insights ───
  console.log("━━━ 4. AI Analytics Insights ━━━\n");

  const insightsAgent = mastra.getAgent("insights-agent");
  const insights = await insightsAgent.generate(
    "Generate a weekly performance report. We produced 47 content pieces. Instagram engagement: 5.1%, TikTok: 6.3%. Follower growth: +340."
  );
  console.log(`  ${insights.text.slice(0, 300)}...\n`);

  // ─── 5. Influencer Discovery ───
  console.log("━━━ 5. Influencer Discovery ━━━\n");

  const influencerAgent = mastra.getAgent("influencer-agent");
  const influencers = await influencerAgent.generate(
    "Find Instagram influencers in the fitness niche for a brand targeting millennials."
  );
  console.log(`  ${influencers.text.slice(0, 300)}...\n`);

  // ─── Summary ───
  console.log("═══════════════════════════════════════════");
  console.log("  Demo Complete!");
  console.log("═══════════════════════════════════════════\n");
  console.log("  Features demonstrated:");
  console.log("    ✅ Multi-platform content generation (4 platforms)");
  console.log("    ✅ Multi-agent team coordination");
  console.log("    ✅ Community auto-reply with escalation");
  console.log("    ✅ AI-powered analytics insights");
  console.log("    ✅ Influencer discovery");
  console.log("\n  Full SaaS includes:");
  console.log("    • Next.js web app with 8+ pages");
  console.log("    • PostgreSQL + pgvector + Drizzle ORM");
  console.log("    • Better Auth with organization support");
  console.log("    • 15+ specialized AI agents");
  console.log("    • 4-layer memory system");
  console.log("    • RAG knowledge base");
  console.log("    • MCP server for external clients");
  console.log("    • Evaluation scorers");
  console.log("    • Guardrails (injection, PII, moderation)");
  console.log("    • RBAC with 4 roles");
  console.log("    • Docker + CI/CD deployment");
  console.log("\n  🎉 30-chapter Mastra curriculum complete!");
}

main().catch((error) => {
  console.error("Demo error:", error.message);
  process.exit(1);
});
