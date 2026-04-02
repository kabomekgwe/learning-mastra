// ============================================
// Chapter 09: Multi-Agent Systems
// File: src/index.ts
// ============================================
//
// This chapter demonstrates multi-agent systems — a supervisor
// that delegates tasks to specialist sub-agents.
//
// The Content Supervisor coordinates:
// - Copywriter (writes the post)
// - Hashtag Researcher (finds optimal hashtags)
// - Content Reviewer (checks brand consistency)

import * as readline from "node:readline";
import { mastra } from "./mastra/index.js";
import { printStream } from "./utils/stream-printer.js";

function createInterface(): readline.Interface {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

function askQuestion(
  rl: readline.Interface,
  prompt: string
): Promise<string | null> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      const trimmed = answer.trim();
      if (["exit", "quit", "q"].includes(trimmed.toLowerCase())) {
        resolve(null);
      } else {
        resolve(trimmed);
      }
    });
  });
}

async function main() {
  console.log("===========================================");
  console.log(" Chapter 09: Multi-Agent Content Team");
  console.log("===========================================\n");

  // Get the supervisor — it coordinates the whole team
  const supervisor = mastra.getAgent("content-supervisor");
  console.log(`✓ Supervisor loaded: "${supervisor.name}"`);
  console.log("  Team: Copywriter, Hashtag Researcher, Content Reviewer\n");

  console.log("  The supervisor will delegate your request to specialists.");
  console.log("  Watch it coordinate the team!\n");
  console.log("  Try:");
  console.log('  → "Create an Instagram carousel about morning workout routines"');
  console.log('  → "Write a LinkedIn post about AI in fitness coaching"');
  console.log('  → "Make a TikTok script about protein shake recipes"\n');

  const rl = createInterface();

  while (true) {
    const userInput = await askQuestion(rl, "\n💬 You: ");
    if (userInput === null) break;
    if (userInput === "") continue;

    console.log("\n👔 Supervisor coordinating team...\n");

    // The supervisor will call delegation tools which in turn call
    // specialist agents. This creates a hierarchy:
    // User → Supervisor → [Copywriter, Hashtag Researcher, Reviewer]
    const stream = await supervisor.stream(userInput);
    await printStream(stream.textStream);

    // Show delegation trace
    const toolCalls = await stream.toolCalls;
    if (toolCalls && toolCalls.length > 0) {
      console.log("\n\n📋 Delegation trace:");
      for (const call of toolCalls) {
        const toolName = call.payload.toolName;
        const task = (call.payload.args as Record<string, string>)?.task ?? "";
        console.log(`   → ${toolName}`);
        console.log(`     Task: "${task.slice(0, 100)}${task.length > 100 ? "..." : ""}"`);
      }
    }

    const usage = await stream.usage;
    if (usage) {
      console.log(
        `\n  📊 Total tokens: ${usage.inputTokens ?? 0} in / ${usage.outputTokens ?? 0} out`
      );
    }
  }

  console.log("\n✅ Chapter 09 complete! Multi-agent coordination working.");
  console.log("   Next up: Chapter 10 — Evals: Measuring Agent Quality");
  rl.close();
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  process.exit(1);
});
