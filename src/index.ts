// ============================================
// Chapter 03: Tools - Giving Agents Real-World Capabilities
// File: src/index.ts
// ============================================
//
// This chapter upgrades the chat to use the Research Agent which has tools.
// The agent now autonomously decides when to call tools based on your question.
// Watch the agent call trending-topics, hashtag-analyzer, or posting-time tools.
//
// KEY DIFFERENCE from Chapter 02:
// - The agent now has tools — it can fetch data, not just reason about it
// - Tool calls happen transparently within generate()/stream()
// - The response includes toolCalls and toolResults you can inspect

import * as readline from "node:readline";
import { mastra } from "./mastra/index.js";
// printStream is available from Ch02 but we use generate() here to inspect tool calls
// import { printStream } from "./utils/stream-printer.js";

type ChatMessage =
  | { role: "user"; content: string }
  | { role: "assistant"; content: string };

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
  console.log(" Chapter 03: Tools - Real-World Capabilities");
  console.log("===========================================\n");

  // Use the research agent — it has 3 tools attached:
  // - get-trending-topics: Fetch trends for any platform
  // - analyze-hashtag: Get hashtag performance metrics
  // - get-best-posting-time: Optimal posting schedules
  const agent = mastra.getAgent("research-agent");
  console.log(`✓ Agent loaded: "${agent.name}"`);
  console.log("  This agent has tools — ask about trends, hashtags, or posting times.");
  console.log('  Type "exit" to quit.\n');

  // Suggest some prompts that will trigger tool usage
  console.log("  Try these prompts to see tools in action:");
  console.log('  → "What\'s trending on Instagram right now?"');
  console.log('  → "Analyze the hashtag #AIMarketing"');
  console.log('  → "When should I post on LinkedIn for B2B?"');
  console.log('  → "Give me a full research report for TikTok fitness content"\n');

  const messages: ChatMessage[] = [];
  const rl = createInterface();

  while (true) {
    const userInput = await askQuestion(rl, "\n💬 You: ");
    if (userInput === null) break;
    if (userInput === "") continue;

    messages.push({ role: "user", content: userInput });
    console.log("\n🔍 Researching...\n");

    // Using generate() instead of stream() here to demonstrate
    // how tool calls work — we can inspect toolCalls and toolResults
    // in the response object.
    //
    // The flow:
    // 1. LLM reads the message and decides which tool(s) to call
    // 2. Mastra validates the tool inputs against Zod schemas
    // 3. Tool execute() functions run and return results
    // 4. Results are fed back to the LLM
    // 5. LLM generates a final response synthesizing the tool data
    const response = await agent.generate(messages);

    // Display the final synthesized response
    console.log("🤖 Agent Response:");
    console.log("-------------------------------------------");
    console.log(response.text);
    console.log("-------------------------------------------");

    // Inspect tool calls — this shows you exactly which tools the agent used.
    // Each step can contain tool calls (the agent might use multiple tools).
    //
    // `response.steps` is an array of execution steps:
    //   - Step 1: Initial LLM call (may include tool calls)
    //   - Step 2: After tool results are injected, LLM generates final response
    //   - More steps if the agent chains multiple tool calls
    // Inspect tool calls from the response steps.
    // Each step has toolCalls (ToolCallChunk[]) and toolResults (ToolResultChunk[]).
    // Each chunk has a `payload` property containing the actual data.
    if (response.steps && response.steps.length > 0) {
      console.log("\n🔧 Tool Usage:");
      for (const step of response.steps) {
        if (step.toolCalls && step.toolCalls.length > 0) {
          for (const toolCall of step.toolCalls) {
            // ToolCallChunk.payload contains: { toolCallId, toolName, args }
            console.log(`   ├─ Called: ${toolCall.payload.toolName}`);
            console.log(`   │  Input: ${JSON.stringify(toolCall.payload.args, null, 2).split("\n").join("\n   │  ")}`);
          }
        }
        if (step.toolResults && step.toolResults.length > 0) {
          for (const toolResult of step.toolResults) {
            // ToolResultChunk.payload contains: { toolCallId, toolName, result }
            const resultStr = JSON.stringify(toolResult.payload.result);
            const preview =
              resultStr.length > 200
                ? resultStr.slice(0, 200) + "..."
                : resultStr;
            console.log(`   └─ Result: ${preview}`);
          }
        }
      }
    }

    // Token usage
    if (response.usage) {
      console.log(
        `\n  📊 Tokens: ${response.usage.inputTokens ?? 0} in / ${response.usage.outputTokens ?? 0} out`
      );
    }

    messages.push({ role: "assistant", content: response.text });
  }

  console.log("\n✅ Chapter 03 complete! Your agent can now use tools.");
  console.log("   Next up: Chapter 04 — Structured Output: Type-Safe Responses");

  rl.close();
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  if (error.message?.includes("API key") || error.message?.includes("401")) {
    console.error("\n💡 Hint: Set OLLAMA_API_KEY in your .env file.");
  }
  process.exit(1);
});
