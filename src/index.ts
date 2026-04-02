// ============================================
// Chapter 02: Streaming Responses and Conversation UX
// File: src/index.ts
// ============================================
//
// This file implements an interactive multi-turn chat session with streaming.
// It replaces Chapter 01's single-question pattern with a conversation loop
// that maintains message history and streams responses in real-time.
//
// KEY CONCEPTS:
// 1. agent.stream() — Returns a stream object with textStream for real-time output
// 2. textStream — Async iterable yielding text chunks as the LLM generates them
// 3. Message history — Array of {role, content} objects passed to stream()
// 4. Token tracking — Accumulate usage across multiple turns
// 5. readline — Node.js built-in for reading user input from the terminal
//
// ARCHITECTURE:
// User types → readline captures → message added to history →
// agent.stream({ messages }) → textStream consumed → response added to history →
// loop back for next user input

import * as readline from "node:readline";
import { mastra } from "./mastra/index.js";
import { printStream } from "./utils/stream-printer.js";

// We use the CoreMessage type from AI SDK (re-exported by Mastra internals).
// CoreMessage is a discriminated union: CoreUserMessage | CoreAssistantMessage | CoreSystemMessage | CoreToolMessage
// Each has a `role` field and a `content` field.
// For simplicity, we define a compatible type that covers user and assistant messages.
// The `as const` on role literals ensures TypeScript narrows correctly.
type ChatMessage =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string };

// Track total token usage across the entire conversation session.
// This helps you understand the cost of multi-turn conversations.
interface SessionUsage {
  totalInput: number;
  totalOutput: number;
  totalTokens: number;
  turnCount: number;
}

/**
 * Creates a readline interface for terminal input/output.
 * This is the standard Node.js way to build interactive CLI apps.
 */
function createInterface(): readline.Interface {
  return readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
}

/**
 * Prompts the user for input and returns their response.
 * Returns null if the user wants to quit.
 */
function askQuestion(
  rl: readline.Interface,
  prompt: string
): Promise<string | null> {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      const trimmed = answer.trim();
      // Allow various quit commands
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
  console.log(" Chapter 02: Streaming Responses & Chat UX");
  console.log("===========================================\n");

  // Get the chat agent from the Mastra registry.
  const agent = mastra.getAgent("chat-agent");
  console.log(`✓ Agent loaded: "${agent.name}"`);
  console.log('  Type your message and press Enter. Type "exit" to quit.\n');

  // Initialize conversation history.
  // This array grows with each turn — both user messages and agent responses
  // are stored here. We pass the full history to stream() on each turn so
  // the agent has context of the entire conversation.
  const messages: ChatMessage[] = [];

  // Track cumulative token usage across all turns.
  const sessionUsage: SessionUsage = {
    totalInput: 0,
    totalOutput: 0,
    totalTokens: 0,
    turnCount: 0,
  };

  const rl = createInterface();

  // Main conversation loop — runs until the user types "exit"
  while (true) {
    // Get user input
    const userInput = await askQuestion(rl, "\n💬 You: ");

    // Check if the user wants to quit
    if (userInput === null || userInput === "") {
      if (userInput === null) break; // User typed exit
      continue; // Empty input, ask again
    }

    // Add the user's message to conversation history.
    // The role "user" tells the LLM this came from the human.
    messages.push({ role: "user", content: userInput });

    console.log("\n🤖 Agent: ");

    // Call agent.stream() with the full message history.
    //
    // KEY DIFFERENCE from Chapter 01's generate():
    // - generate() waits for the entire response, then returns it
    // - stream() returns immediately with a stream object
    //
    // The stream object contains:
    // - textStream: AsyncIterable<string> — yields text chunks in real-time
    // - toolCalls: Promise — resolves when all tool calls complete (Ch03)
    // - toolResults: Promise — resolves with tool outputs (Ch03)
    // - steps: Promise — resolves with all reasoning steps
    // - usage: Promise — resolves with token counts AFTER stream completes
    //
    // We pass `messages` (the full history array) instead of a single string.
    // This gives the agent context of the entire conversation.
    // Mastra accepts: string | string[] | MessageInput | MessageInput[]
    // So we pass our MessageInput[] array directly (not wrapped in an object).
    const stream = await agent.stream(messages);

    // Consume the textStream and print tokens in real-time.
    // printStream() uses `for await...of` to iterate over the async iterable,
    // writing each chunk to stdout as it arrives.
    const responseText = await printStream(stream.textStream);

    // Add the agent's complete response to conversation history.
    // This ensures the next turn has full context of what was said.
    messages.push({ role: "assistant", content: responseText });

    // Await the usage promise — this resolves after the stream is fully consumed.
    // Token usage is only available after the stream completes because the LLM
    // doesn't know the final output token count until it's done generating.
    const usage = await stream.usage;
    sessionUsage.turnCount++;

    if (usage) {
      sessionUsage.totalInput += usage.inputTokens ?? 0;
      sessionUsage.totalOutput += usage.outputTokens ?? 0;
      sessionUsage.totalTokens += usage.totalTokens ?? 0;

      // Display per-turn and cumulative usage.
      console.log(
        `\n  📊 Turn ${sessionUsage.turnCount}: ${usage.inputTokens ?? 0} in / ${usage.outputTokens ?? 0} out | ` +
          `Session total: ${sessionUsage.totalTokens} tokens`
      );
    }
  }

  // Session summary when the user exits.
  console.log("\n===========================================");
  console.log(" Session Summary");
  console.log("===========================================");
  console.log(`  Turns:        ${sessionUsage.turnCount}`);
  console.log(`  Messages:     ${messages.length}`);
  console.log(`  Input tokens: ${sessionUsage.totalInput}`);
  console.log(`  Output tokens: ${sessionUsage.totalOutput}`);
  console.log(`  Total tokens: ${sessionUsage.totalTokens}`);
  console.log("\n✅ Chapter 02 complete! You've built a streaming conversation agent.");
  console.log("   Next up: Chapter 03 — Tools: Giving Agents Real-World Capabilities");

  rl.close();
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);

  if (error.message?.includes("API key") || error.message?.includes("401")) {
    console.error("\n💡 Hint: Set OLLAMA_API_KEY in your .env file.");
  }

  process.exit(1);
});
