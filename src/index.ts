// ============================================
// Chapter 08: RAG - Teaching Agents from Documents
// File: src/index.ts
// ============================================
//
// This chapter demonstrates RAG (Retrieval Augmented Generation):
// The content writer agent queries the brand knowledge base before writing.
//
// Prerequisites:
// 1. PostgreSQL running: docker-compose up -d
// 2. Knowledge base seeded: npx tsx src/scripts/seed-knowledge.ts
// 3. OPENAI_API_KEY set (for embeddings)
//
// The agent will use the brand-knowledge-search tool to find relevant
// brand guidelines, then write content aligned with them.

import * as readline from "node:readline";
import { mastra } from "./mastra/index.js";
// printStream available from Ch02 — using generate() here to inspect tool calls
// import { printStream } from "./utils/stream-printer.js";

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
  console.log(" Chapter 08: RAG - Brand Knowledge Base");
  console.log("===========================================\n");

  const agent = mastra.getAgent("content-writer");
  console.log(`✓ Agent loaded: "${agent.name}"`);
  console.log("  This agent queries the brand knowledge base before writing.\n");

  console.log("  Prerequisites:");
  console.log("    1. docker-compose up -d (PostgreSQL + pgvector)");
  console.log("    2. npx tsx src/scripts/seed-knowledge.ts (ingest docs)");
  console.log("");
  console.log("  Try these prompts:");
  console.log('  → "Write an Instagram Reel script about morning workouts"');
  console.log('  → "Create a Twitter thread about AI in fitness"');
  console.log('  → "What are our brand voice guidelines?"');
  console.log("");

  const rl = createInterface();

  while (true) {
    const userInput = await askQuestion(rl, "\n💬 You: ");
    if (userInput === null) break;
    if (userInput === "") continue;

    console.log("\n🤖 Writer:");

    // The agent will automatically call brand-knowledge-search
    // when it needs brand information. The RAG tool:
    // 1. Embeds the search query as a vector
    // 2. Searches PgVector for similar document chunks
    // 3. Returns the top-K most relevant chunks
    // 4. The agent uses these chunks to write on-brand content
    const response = await agent.generate(userInput);

    console.log("-------------------------------------------");
    console.log(response.text);
    console.log("-------------------------------------------");

    // Show which tools were used (should show brand-knowledge-search)
    if (response.steps) {
      for (const step of response.steps) {
        if (step.toolCalls && step.toolCalls.length > 0) {
          console.log("\n🔧 RAG queries:");
          for (const call of step.toolCalls) {
            console.log(`   → ${call.payload.toolName}: "${JSON.stringify(call.payload.args)}"`);
          }
        }
      }
    }

    if (response.usage) {
      console.log(
        `\n📊 Tokens: ${response.usage.inputTokens ?? 0} in / ${response.usage.outputTokens ?? 0} out`
      );
    }
  }

  console.log("\n✅ Chapter 08 complete! Your agent uses RAG for on-brand content.");
  console.log("   Next up: Chapter 09 — Multi-Agent Systems");

  rl.close();
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  if (error.message?.includes("ECONNREFUSED")) {
    console.error("\n💡 Hint: Start PostgreSQL with: docker-compose up -d");
  }
  process.exit(1);
});
