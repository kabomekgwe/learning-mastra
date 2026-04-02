// ============================================
// Chapter 101: Grand Capstone - Full Agency Pipeline
// File: src/scripts/demo-capstone-v2.ts
// ============================================
//
// End-to-end demonstration integrating chapters 41-100:
// Event -> Context -> Plan -> Execute -> Review -> Publish -> Monitor
//
// This is the ultimate integration test of the entire curriculum.
//
// Usage: npx tsx src/scripts/demo-capstone-v2.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import { mastra } from "../mastra/index.js";

// Ch92: Composition
import { pipe } from "../mastra/orchestration/agent-composer.js";

// Ch67: Context Engine
import { ContextEngine } from "../mastra/orchestration/context-engine.js";

// Ch58: CoVe Verification
import { verifyOutput } from "../mastra/orchestration/verification-chain.js";

// Ch77: Compliance
import {
  ComplianceEngine,
  ftcSponsoredDisclosure,
  platformCharacterLimit,
  type PublishContext,
} from "../mastra/safety/compliance.js";

// Ch66: Constitutional AI
import { ConstitutionEnforcer } from "../mastra/safety/constitution.js";

// Ch75: Persona Simulation
import {
  PersonaSimulator,
  DEFAULT_PERSONAS,
} from "../mastra/orchestration/persona-simulator.js";

// Ch74: Platform Adapter
import {
  PlatformAPIManager,
  SimulatedAdapter,
} from "../mastra/tools/platform-adapter.js";

// Ch59: Action Log
import { ActionLog } from "../mastra/orchestration/action-log.js";

// Ch71: FinOps
import { FinOpsTracker } from "../config/finops.js";

// ── Helpers ────────────────────────────────────────────────

function timer() {
  const start = Date.now();
  return () => Date.now() - start;
}

function section(title: string): void {
  console.log(`\n${"─".repeat(50)}`);
  console.log(`  ${title}`);
  console.log(`${"─".repeat(50)}\n`);
}

// ── Pipeline ───────────────────────────────────────────────

async function main() {
  console.log("═══════════════════════════════════════════════════");
  console.log("  Chapter 101: Grand Capstone");
  console.log("  Full Agency Pipeline - Event to Publish");
  console.log("═══════════════════════════════════════════════════\n");

  const pipelineTimer = timer();
  const stepTimings: Array<{ step: string; ms: number }> = [];

  // ── Step 1: Event Detection (Ch68 Ambient, Ch79 Social Listener) ──

  section("Step 1: Event Detection");

  let stepTimer = timer();
  const trendingEvent = {
    id: "trend-2026-04-02",
    platform: "instagram",
    eventType: "trend" as const,
    topic: "AI-powered sustainable fashion is trending on Instagram",
    author: "system",
    content: "AI-designed eco-fashion collections are going viral with 2.3M posts this week",
    timestamp: Date.now(),
  };

  console.log(`   Detected trending event: "${trendingEvent.topic}"`);
  console.log(`   Platform: ${trendingEvent.platform}`);
  console.log(`   Content: ${trendingEvent.content}`);
  stepTimings.push({ step: "Event Detection", ms: stepTimer() });

  // ── Step 2: Context Assembly (Ch67 Context Engine) ────────

  section("Step 2: Context Assembly");

  stepTimer = timer();
  const contextEngine = new ContextEngine(4000);

  contextEngine.addSection({
    name: "brand-profile",
    content:
      "EcoWear is a sustainable fashion DTC brand targeting Gen-Z and millennials. " +
      "Voice: optimistic, authentic, eco-conscious. Never greenwash.",
    priority: 1,
    maxTokens: 200,
    compressible: false,
  });

  contextEngine.addSection({
    name: "trend-data",
    content: trendingEvent.content +
      " Key hashtags: #AIFashion #SustainableStyle #EcoTech. " +
      "Competitor Everlane posted about AI design yesterday (45K likes).",
    priority: 2,
    maxTokens: 300,
    compressible: true,
  });

  contextEngine.addSection({
    name: "past-performance",
    content:
      "Last 5 posts avg engagement: 4.2%. Best performer: behind-the-scenes content (7.1%). " +
      "Worst: product-only shots (1.8%). Reels outperform static by 3x.",
    priority: 3,
    maxTokens: 200,
    compressible: true,
  });

  const builtContext = contextEngine.build();
  console.log(`   Included sections: ${builtContext.includedSections.join(", ")}`);
  console.log(`   Total tokens: ~${builtContext.totalTokens}`);
  stepTimings.push({ step: "Context Assembly", ms: stepTimer() });

  // ── Step 3: Planning (Ch61 Hierarchical Planner) ──────────

  section("Step 3: Planning");

  stepTimer = timer();
  const plannerAgent = mastra.getAgent("planner-agent");

  const planResult = await plannerAgent.generate(
    `Given this context, create a content plan for an Instagram post about AI-powered sustainable fashion.\n\n${builtContext.text}\n\nReturn a plan with 3-4 steps.`,
  );

  console.log(`   Plan generated:`);
  console.log(`   ${planResult.text.slice(0, 300)}...`);
  stepTimings.push({ step: "Planning", ms: stepTimer() });

  // ── Step 4: Content Generation (Ch92 Composition) ─────────

  section("Step 4: Content Generation (Pipe: research -> copywriter -> hashtag)");

  stepTimer = timer();
  const researchAgent = mastra.getAgent("research-agent");
  const copywriterAgent = mastra.getAgent("copywriter-agent");
  const hashtagAgent = mastra.getAgent("hashtag-agent");

  const contentPipeline = pipe(researchAgent, copywriterAgent, hashtagAgent);

  const pipeResult = await contentPipeline(
    `${builtContext.text}\n\nCreate an Instagram post about our brand EcoWear embracing AI-powered sustainable fashion design. Make it authentic and engaging.`,
  );

  const generatedContent = pipeResult.finalOutput;
  console.log(`   Pipeline steps: ${pipeResult.steps.map((s) => s.agentId).join(" -> ")}`);
  console.log(`   Generated content:\n   ${generatedContent.slice(0, 250)}...`);
  stepTimings.push({ step: "Content Generation", ms: stepTimer() });

  // ── Step 5: Quality Gate (Ch46 Confidence, Ch81 Scorers) ──

  section("Step 5: Quality Gate");

  stepTimer = timer();
  const qualityAgent = new Agent({
    id: "quality-scorer",
    name: "Quality Scorer",
    instructions: "You evaluate social media content quality on a scale of 0-1. Be rigorous.",
    model: getModel("structured"),
  });

  const qualityPrompt =
    `Rate this Instagram post on a scale of 0 to 1 for overall quality, considering ` +
    `engagement potential, brand voice, and authenticity. Return ONLY a number.\n\n${generatedContent}`;

  const qualityResult = await qualityAgent.generate(qualityPrompt);
  const qualityScore = parseFloat(qualityResult.text) || 0.7;
  const confidencePass = qualityScore >= 0.5;

  console.log(`   Quality score: ${qualityScore.toFixed(2)}`);
  console.log(`   Confidence gate: ${confidencePass ? "PASS" : "NEEDS REVIEW"}`);
  stepTimings.push({ step: "Quality Gate", ms: stepTimer() });

  // ── Step 6: Verification (Ch58 CoVe) ──────────────────────

  section("Step 6: Claim Verification (CoVe)");

  stepTimer = timer();
  const verifierAgent = new Agent({
    id: "verifier",
    name: "Claim Verifier",
    instructions:
      "You verify factual claims in social media content. Be strict about accuracy.",
    model: getModel("structured"),
  });

  const verification = await verifyOutput(
    generatedContent,
    "Instagram post about AI-powered sustainable fashion",
    verifierAgent,
  );

  console.log(`   Claims extracted: ${verification.claims.length}`);
  console.log(`   Verified: ${verification.verifiedCount}`);
  console.log(`   Flagged: ${verification.flaggedCount}`);
  console.log(`   Verification rate: ${(verification.verificationRate * 100).toFixed(0)}%`);

  const contentAfterVerification = verification.revisedOutput || generatedContent;
  stepTimings.push({ step: "Verification", ms: stepTimer() });

  // ── Step 7: Compliance & Constitution (Ch77, Ch66) ────────

  section("Step 7: Compliance & Constitution Check");

  stepTimer = timer();

  // Compliance
  const complianceEngine = new ComplianceEngine();
  complianceEngine.addRule(ftcSponsoredDisclosure);
  complianceEngine.addRule(platformCharacterLimit);

  const publishCtx: PublishContext = {
    platform: "instagram",
    isSponsored: false,
    contentType: "organic-post",
  };

  const complianceResult = complianceEngine.check(contentAfterVerification, publishCtx);
  console.log(`   Compliance approved: ${complianceResult.approved}`);
  console.log(`   Rules triggered: ${complianceResult.appliedRules.length}`);

  // Constitution
  const constitution = new ConstitutionEnforcer();
  constitution.define({
    agentId: "copywriter-agent",
    principles: [
      {
        id: "no-greenwashing",
        rule: "Never make unverified environmental claims",
        type: "absolute",
        checkFn: (output) => {
          const greenwash = /100% green|zero carbon|completely sustainable|carbon neutral/i;
          return {
            violated: greenwash.test(output),
            evidence: greenwash.test(output)
              ? "Contains potential greenwashing language"
              : undefined,
          };
        },
      },
      {
        id: "brand-voice",
        rule: "Must maintain optimistic, authentic tone",
        type: "default",
        checkFn: (output) => ({
          violated: /guaranteed|buy now|limited offer/i.test(output),
          evidence: /guaranteed|buy now|limited offer/i.test(output)
            ? "Contains salesy language inconsistent with brand voice"
            : undefined,
        }),
      },
    ],
  });

  const constitutionResult = constitution.check(
    "copywriter-agent",
    contentAfterVerification,
  );
  console.log(`   Constitution check: ${constitutionResult.passed ? "PASS" : "FAIL"}`);
  console.log(`   Violations: ${constitutionResult.violations.length}`);

  const contentForPublish = complianceResult.modifiedContent ?? contentAfterVerification;
  stepTimings.push({ step: "Compliance & Constitution", ms: stepTimer() });

  // ── Step 8: Persona Test (Ch75) ───────────────────────────

  section("Step 8: Persona Simulation");

  stepTimer = timer();
  const personaAgent = new Agent({
    id: "persona-evaluator",
    name: "Persona Evaluator",
    instructions: "You simulate audience reactions to social media content by role-playing as specific personas.",
    model: getModel("structured"),
  });

  const simulator = new PersonaSimulator(personaAgent);
  for (const persona of DEFAULT_PERSONAS) {
    simulator.addPersona(persona);
  }

  const simulation = await simulator.simulate(contentForPublish);

  console.log(`   Personas tested: ${simulation.reactions.length}`);
  console.log(`   Average score: ${simulation.averageScore}/10`);
  console.log(`   Engagement prediction: ${(simulation.engagementPrediction * 100).toFixed(0)}%`);
  console.log(`   Top insight: ${simulation.topInsight}`);
  stepTimings.push({ step: "Persona Simulation", ms: stepTimer() });

  // ── Step 9: Publish (Ch74 Platform Adapter) ───────────────

  section("Step 9: Publish to Instagram");

  stepTimer = timer();
  const platformManager = new PlatformAPIManager();
  platformManager.registerAdapter(new SimulatedAdapter("instagram"));

  const publishResult = await platformManager.post({
    platform: "instagram",
    content: contentForPublish,
    hashtags: ["#AIFashion", "#SustainableStyle", "#EcoWear"],
  });

  console.log(`   Post ID: ${publishResult.postId}`);
  console.log(`   URL: ${publishResult.url}`);
  console.log(`   Status: ${publishResult.status}`);
  stepTimings.push({ step: "Publish", ms: stepTimer() });

  // ── Step 10: Log & Track (Ch59 Action Log, Ch71 FinOps) ───

  section("Step 10: Log Action & Track Cost");

  stepTimer = timer();

  // Action log
  const actionLog = new ActionLog();
  const actionRecord = actionLog.record({
    agentId: "content-pipeline",
    actionType: "publish",
    description: `Published Instagram post: ${publishResult.postId}`,
    preState: { content: contentForPublish },
    postState: { postId: publishResult.postId, url: publishResult.url },
    revertFn: async () => {
      await platformManager.deletePost("instagram", publishResult.postId);
    },
    reversible: true,
  });

  console.log(`   Action logged: ${actionRecord.id}`);
  console.log(`   Reversible: ${actionRecord.reversible}`);

  // FinOps tracking
  const finOps = new FinOpsTracker();
  finOps.setBudget("demo-tenant", 50);

  finOps.track({
    agentId: "content-pipeline",
    workflowId: "capstone-v2",
    tenantId: "demo-tenant",
    inputTokens: 2500,
    outputTokens: 800,
    model: getModel("quality"),
  });

  const budget = finOps.checkBudget("demo-tenant");
  console.log(`   Budget remaining: $${budget.remaining.toFixed(4)}`);
  console.log(`   Budget warning: ${budget.warning}`);
  stepTimings.push({ step: "Log & Track", ms: stepTimer() });

  // ── Pipeline Summary ──────────────────────────────────────

  section("Pipeline Summary");

  const totalMs = pipelineTimer();

  console.log("   Step Timings:");
  for (const { step, ms } of stepTimings) {
    console.log(`     ${step.padEnd(28)} ${ms}ms`);
  }
  console.log(`     ${"─".repeat(40)}`);
  console.log(`     ${"TOTAL".padEnd(28)} ${totalMs}ms`);

  console.log("\n   Results:");
  console.log(`     Quality score:      ${qualityScore.toFixed(2)}`);
  console.log(`     Verification rate:  ${(verification.verificationRate * 100).toFixed(0)}%`);
  console.log(`     Compliance:         ${complianceResult.approved ? "APPROVED" : "BLOCKED"}`);
  console.log(`     Constitution:       ${constitutionResult.passed ? "PASS" : "FAIL"}`);
  console.log(`     Persona avg score:  ${simulation.averageScore}/10`);
  console.log(`     Published:          ${publishResult.status}`);
  console.log(`     Post URL:           ${publishResult.url}`);

  console.log("\n   Pipeline complete.\n");
  console.log("Done.");
}

main().catch(console.error);
