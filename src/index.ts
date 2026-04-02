// ============================================
// Chapter 01: Hello Mastra - Your First AI Agent
// File: src/index.ts
// ============================================
//
// This is the entry point for our CLI application.
// It demonstrates the core Mastra workflow:
//   1. Import the Mastra instance
//   2. Get an agent from the registry
//   3. Call agent.generate() with a user message
//   4. Process the response
//
// KEY CONCEPTS:
// 1. mastra.getAgent(id) — Retrieve a registered agent by its ID
// 2. agent.generate(prompt) — Send a message and get a complete response
// 3. Response shape — { text, toolCalls, toolResults, steps, usage }
//
// Run this file with: npm run dev
// Or directly: npx tsx src/index.ts

import { mastra } from "./mastra/index.js";

/**
 * Main function — demonstrates the complete Mastra agent lifecycle:
 * Initialize → Get Agent → Generate → Display Response
 */
async function main() {
  console.log("===========================================");
  console.log(" Chapter 01: Hello Mastra - Your First AI Agent");
  console.log("===========================================\n");

  // Step 1: Retrieve the agent from the Mastra registry.
  // The agent was registered in src/mastra/index.ts with the key "ask-agent".
  // getAgent() returns the Agent instance, ready to use.
  const agent = mastra.getAgent("ask-agent");
  console.log(`✓ Agent loaded: "${agent.name}"\n`);

  // Step 2: Define our prompt — a real-world social media question.
  // This is what a user of our future SaaS might ask.
  const prompt =
    "I'm launching a new fitness brand targeting millennials. " +
    "What should my social media strategy look like for the first 30 days? " +
    "Focus on Instagram and TikTok.";

  console.log("📝 Prompt:");
  console.log(`   "${prompt}"\n`);
  console.log("⏳ Generating response...\n");

  // Step 3: Call agent.generate() — this sends the prompt to the LLM
  // (Ollama Cloud in our case) along with the system instructions,
  // and waits for the complete response.
  //
  // generate() returns an object with:
  //   - text: The agent's response as a string
  //   - toolCalls: Array of tools the agent wanted to call (empty for now — Ch03)
  //   - toolResults: Results from tool executions (empty for now — Ch03)
  //   - steps: Array of reasoning steps the agent took
  //   - usage: Token counts { inputTokens, outputTokens, totalTokens }
  const response = await agent.generate(prompt);

  // Step 4: Display the response.
  console.log("🤖 Agent Response:");
  console.log("-------------------------------------------");
  console.log(response.text);
  console.log("-------------------------------------------\n");

  // Step 5: Display usage statistics.
  // Token usage helps you understand costs and optimize prompts.
  // With Ollama Cloud, you're billed based on token consumption.
  // Usage follows the AI SDK v5 shape:
  //   { inputTokens, outputTokens, totalTokens }
  // (NOT promptTokens/completionTokens — that was the old AI SDK v4 naming)
  if (response.usage) {
    console.log("📊 Token Usage:");
    console.log(`   Input tokens:  ${response.usage.inputTokens}`);
    console.log(`   Output tokens: ${response.usage.outputTokens}`);
    console.log(`   Total tokens:  ${response.usage.totalTokens}`);
  }

  console.log("\n✅ Chapter 01 complete! You've built your first Mastra agent.");
  console.log("   Next up: Chapter 02 — Streaming Responses and Conversation UX");
}

// Run the main function and handle any errors.
// Common errors:
//   - "OLLAMA_API_KEY not set" → Create a .env file with your Ollama Cloud API key
//   - "Model not found" → Check the model name at https://mastra.ai/models/providers/ollama-cloud
//   - Network errors → Check your internet connection (Ollama Cloud is a remote API)
main().catch((error) => {
  console.error("\n❌ Error:", error.message);

  if (error.message?.includes("API key") || error.message?.includes("401")) {
    console.error(
      "\n💡 Hint: Make sure you have a .env file with OLLAMA_API_KEY set."
    );
    console.error("   Copy .env.example to .env and add your key:");
    console.error("   cp .env.example .env");
  }

  process.exit(1);
});
