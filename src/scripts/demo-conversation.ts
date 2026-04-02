// ============================================
// Chapter 88: Long Conversation Manager Demo
// File: src/scripts/demo-conversation.ts
// ============================================
//
// Demonstrates sliding window + summarization for long
// conversations that maintain context without quality degradation.
//
// Usage: npx tsx src/scripts/demo-conversation.ts

import { Agent } from "@mastra/core/agent";
import { getModel } from "../config/models.js";
import {
  ConversationManager,
  type AssembledContext,
} from "../mastra/orchestration/conversation-manager.js";

function printContext(label: string, ctx: AssembledContext): void {
  console.log(`\n--- ${label} ---`);
  console.log(`  Token estimate: ${ctx.totalTokensEstimate}`);
  console.log(`  Recent messages: ${ctx.recentMessages.length}`);
  if (ctx.systemContext) {
    console.log(`  System context:\n${indent(ctx.systemContext, 4)}`);
  } else {
    console.log("  System context: (empty — no compression yet)");
  }
}

function indent(text: string, spaces: number): string {
  const pad = " ".repeat(spaces);
  return text
    .split("\n")
    .map((line) => `${pad}${line}`)
    .join("\n");
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 88: Long Conversation Manager Demo");
  console.log("  Sliding Window + Summarization");
  console.log("===========================================\n");

  // Summarizer agent for compression
  const summarizer = new Agent({
    id: "summarizer-agent",
    name: "Summarizer",
    instructions:
      "You are a conversation summarizer. When given a conversation, extract a concise summary and key facts. Always respond with valid JSON matching the requested schema.",
    model: getModel("structured"),
  });

  const manager = new ConversationManager({ windowSize: 5, maxKeyFacts: 15 });

  // --- Simulate 15 turns ---
  console.log("--- Simulating 15-turn brand strategy conversation ---\n");

  // Turns 1-5: Brand identity
  const brandTurns: Array<{ role: "user" | "assistant"; content: string }> = [
    { role: "user", content: "Let's build a brand strategy for FitLife, a fitness app targeting millennials aged 25-35." },
    { role: "assistant", content: "Great! FitLife should position itself as the 'anti-gym' fitness brand — making exercise accessible and fun for busy millennials. Core values: accessibility, community, progress over perfection." },
    { role: "user", content: "I love the anti-gym angle. What should our brand voice sound like?" },
    { role: "assistant", content: "FitLife's brand voice should be: encouraging but not pushy, knowledgeable but not preachy, casual but credible. Think 'supportive best friend who happens to be a personal trainer'. Avoid fitness bro culture language." },
    { role: "user", content: "Perfect. Our main differentiator is AI-powered adaptive workouts. How do we communicate that?" },
    { role: "assistant", content: "Lead with the benefit, not the tech: 'Workouts that learn you.' Position AI as invisible intelligence — the app just 'gets' what you need. Avoid jargon like 'machine learning algorithms'. Instead: 'Your workout evolves as you do.'" },
    // Turns 6-10: Content pillars
    { role: "user", content: "Now let's define our content pillars for social media." },
    { role: "assistant", content: "Three content pillars for FitLife: 1) Transform Stories — real user progress (60% of content), 2) Quick Wins — 5-min workout tips and hacks (25%), 3) Science Simplified — research translated into actionable advice (15%)." },
    { role: "user", content: "Should we be on TikTok, Instagram, or both?" },
    { role: "assistant", content: "Both, but different strategies. Instagram: polished transformation content, carousel education posts, Reels for quick workouts. TikTok: raw, authentic content — workout fails, day-in-the-life, trending sounds with fitness twists. Budget: 60% Instagram, 40% TikTok." },
  ];

  // Add turns 1-10
  for (let i = 0; i < brandTurns.length; i++) {
    const turn = brandTurns[i];
    manager.addMessage(turn.role, turn.content);
    console.log(`  Turn ${i + 1} (${turn.role}): ${turn.content.slice(0, 60)}...`);
  }

  console.log(`\n  Total turns so far: ${manager.getTurnCount()}`);
  console.log(`  Messages in buffer: ${manager.getState().messages.length}`);

  // --- Compress after turn 10 ---
  console.log("\n--- Compressing conversation (turns 1-5 into summary) ---");
  await manager.compress(summarizer);

  const stateAfterCompress = manager.getState();
  console.log(`  Summary: ${stateAfterCompress.summary.slice(0, 200)}...`);
  console.log(`  Key facts: ${stateAfterCompress.keyFacts.length}`);
  for (const fact of stateAfterCompress.keyFacts.slice(0, 5)) {
    console.log(`    - ${fact}`);
  }
  console.log(`  Messages remaining: ${stateAfterCompress.messages.length}`);

  // Turns 11-15: Posting schedule
  const scheduleTurns: Array<{ role: "user" | "assistant"; content: string }> = [
    { role: "user", content: "What posting frequency do you recommend for each platform?" },
    { role: "assistant", content: "Instagram: 5x/week (3 feed posts, 2 Reels). TikTok: daily (7x/week). Stories on both: daily. This balances visibility with production capacity for a startup team." },
    { role: "user", content: "When are the best times to post for our audience?" },
    { role: "assistant", content: "For millennials 25-35: Instagram peak times are 7-8am (pre-work scroll), 12-1pm (lunch break), 7-9pm (evening wind-down). TikTok: 6-9pm weekdays, 10am-12pm weekends. Always test and iterate with your specific audience." },
    { role: "user", content: "Let's plan the first month's content calendar. Give me week 1." },
  ];

  for (let i = 0; i < scheduleTurns.length; i++) {
    const turn = scheduleTurns[i];
    manager.addMessage(turn.role, turn.content);
    console.log(
      `  Turn ${brandTurns.length + i + 1} (${turn.role}): ${turn.content.slice(0, 60)}...`
    );
  }

  // --- Show assembled context at turn 15 ---
  const context = manager.assembleContext();
  printContext("Assembled context at turn 15", context);

  console.log("\n  Recent messages in window:");
  for (const msg of context.recentMessages) {
    console.log(`    [${msg.role}]: ${msg.content.slice(0, 70)}...`);
  }

  console.log(`\n  Final turn count: ${manager.getTurnCount()}`);
  console.log("\n=== Demo complete ===");
}

main().catch(console.error);
