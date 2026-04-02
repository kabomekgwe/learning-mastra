// ============================================
// Chapter 07: Memory Layers 3 & 4
// File: src/index.ts
// ============================================
//
// This chapter adds Working Memory (Layer 3) and Semantic Recall (Layer 4).
//
// Working Memory: Tell the agent your brand name, tone, audience — it stores
// this as structured data that persists across ALL threads.
//
// Semantic Recall: Ask "What did we discuss about Instagram?" — the agent
// searches past messages by meaning, not just recency.
//
// Try this flow:
// 1. Tell the agent your brand details (name, tone, audience)
// 2. Exit and re-run — the agent remembers your brand profile
// 3. Start a NEW thread — the brand profile carries over (resource-scoped)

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
      if (["exit", "quit", "q", "/quit", "/exit"].includes(trimmed.toLowerCase())) {
        resolve(null);
      } else {
        resolve(trimmed);
      }
    });
  });
}

async function main() {
  console.log("===========================================");
  console.log(" Chapter 07: Working Memory & Semantic Recall");
  console.log("===========================================\n");

  const agent = mastra.getAgent("brand-coach");
  console.log(`✓ Agent loaded: "${agent.name}"`);

  const resourceId = "user-demo";
  // Use a different thread ID to demonstrate cross-thread working memory
  const threadId = "brand-coaching-session-2";

  console.log(`  Resource: ${resourceId} | Thread: ${threadId}\n`);

  console.log("  Layer 3 (Working Memory): Tell the agent your brand details.");
  console.log("    The brand profile persists across ALL threads.");
  console.log("  Layer 4 (Semantic Recall): Ask about past topics.");
  console.log('    Try: "What did we discuss about our brand tone?"');
  console.log('  Type "exit" to quit.\n');

  console.log("  Suggested prompts:");
  console.log('  → "My brand is called FitPro, we\'re in the fitness space"');
  console.log('  → "Our tone should be motivational and energetic"');
  console.log('  → "Our audience is millennials who work out 3-5x/week"');
  console.log('  → "What do you remember about my brand?"');
  console.log("");

  const rl = createInterface();

  while (true) {
    const userInput = await askQuestion(rl, "\n💬 You: ");
    if (userInput === null) break;
    if (userInput === "") continue;

    console.log("\n🤖 Coach:");

    // With all 4 memory layers active, the agent now:
    // 1. Loads last 20 messages from this thread (Layer 1)
    // 2. Loads observations from compressed conversations (Layer 2)
    // 3. Loads the brand profile from working memory (Layer 3)
    // 4. Searches past messages semantically if needed (Layer 4)
    //
    // The agent also has access to the `update-working-memory` tool
    // which it calls automatically when it learns new brand information.
    const stream = await agent.stream(
      [{ role: "user" as const, content: userInput }],
      {
        memory: {
          thread: threadId,
          resource: resourceId,
        },
      }
    );

    await printStream(stream.textStream);

    const usage = await stream.usage;
    if (usage) {
      console.log(
        `\n  📊 Tokens: ${usage.inputTokens ?? 0} in / ${usage.outputTokens ?? 0} out`
      );
    }
  }

  console.log("\n💾 Memory saved (all 4 layers).");
  console.log("   Brand profile persists across threads (Layer 3).");
  console.log("   Past messages searchable by meaning (Layer 4).");
  console.log("\n✅ Chapter 07 complete! Full 4-layer memory system active.");
  console.log("   Next up: Chapter 08 — RAG: Teaching Agents from Documents");

  rl.close();
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  if (error.message?.includes("API key") || error.message?.includes("401")) {
    console.error("\n💡 Hint: Set OLLAMA_API_KEY in your .env file.");
  }
  process.exit(1);
});
