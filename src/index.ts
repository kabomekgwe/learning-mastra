// ============================================
// Chapter 06: Memory Layers 1 & 2
// File: src/index.ts
// ============================================
//
// This chapter demonstrates persistent memory — the agent remembers
// conversations across sessions. Key concepts:
//
// 1. resourceId — Identifies the user (e.g., "user-123")
// 2. threadId — Identifies the conversation thread (e.g., "thread-abc")
// 3. Memory auto-stores messages after each interaction
// 4. Memory auto-loads relevant history before each interaction
//
// Try this: run the script, chat about your brand, exit, then run again
// with the same resourceId/threadId — the agent remembers!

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
  console.log(" Chapter 06: Memory - Persistent Conversations");
  console.log("===========================================\n");

  const agent = mastra.getAgent("brand-coach");
  console.log(`✓ Agent loaded: "${agent.name}"`);

  // RESOURCE ID: Identifies the user.
  // All threads for this resource share the same "user context".
  // In the SaaS, this would be the authenticated user's ID.
  const resourceId = "user-demo";

  // THREAD ID: Identifies this specific conversation.
  // Same thread = same conversation history.
  // New thread = fresh conversation (but same resource = same user).
  //
  // We use a fixed thread so you can resume the conversation across runs.
  // Change this to crypto.randomUUID() for a new conversation each time.
  const threadId = "brand-coaching-session-1";

  console.log(`  Resource ID: ${resourceId}`);
  console.log(`  Thread ID:   ${threadId}`);
  console.log("  (Memory persists to data/mastra.db)\n");
  console.log("  Tell the agent about your brand. Exit and re-run —");
  console.log("  the agent will remember what you said!");
  console.log('  Type "exit" to quit.\n');

  const rl = createInterface();

  while (true) {
    const userInput = await askQuestion(rl, "\n💬 You: ");
    if (userInput === null) break;
    if (userInput === "") continue;

    console.log("\n🤖 Coach:");

    // Call stream() with resourceId and threadId.
    //
    // When memory is attached to an agent, you pass resourceId and threadId
    // as part of the message input. Mastra automatically:
    // 1. Loads the last N messages from this thread (Layer 1: Message History)
    // 2. Loads any observations from this resource (Layer 2: Observational Memory)
    // 3. Prepends them to the conversation context
    // 4. After the response, stores both user message and agent reply
    //
    // The messages parameter format with memory:
    //   [{ role: "user", content: "..." }] — your new message
    //   resourceId and threadId identify WHERE to store/retrieve
    // Memory is configured via the `memory` option in the second argument.
    // `thread` — the thread ID (string or thread object)
    // `resource` — the resource/user ID
    // Mastra loads history for this thread and stores new messages after response.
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

    // Token usage
    const usage = await stream.usage;
    if (usage) {
      console.log(
        `\n  📊 Tokens: ${usage.inputTokens ?? 0} in / ${usage.outputTokens ?? 0} out`
      );
    }
  }

  console.log("\n💾 Memory saved to data/mastra.db");
  console.log("   Re-run this script to continue the conversation.");
  console.log("\n✅ Chapter 06 complete! Your agent now has persistent memory.");
  console.log("   Next up: Chapter 07 — Working Memory & Semantic Recall");

  rl.close();
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  if (error.message?.includes("API key") || error.message?.includes("401")) {
    console.error("\n💡 Hint: Set OLLAMA_API_KEY in your .env file.");
  }
  process.exit(1);
});
