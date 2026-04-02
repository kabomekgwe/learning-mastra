// ============================================
// Chapter 87: Output Parsing & Recovery Demo
// File: src/scripts/demo-output-parser.ts
// ============================================
//
// Demonstrates flexible parsing of malformed LLM responses
// using multiple fallback strategies.
//
// Usage: npx tsx src/scripts/demo-output-parser.ts

import { OutputParser, type ParseResult } from "../mastra/orchestration/output-parser.js";

function printResult<T>(label: string, result: ParseResult<T>): void {
  console.log(`\n--- ${label} ---`);
  console.log(`  Success:  ${result.success}`);
  console.log(`  Strategy: ${result.strategy}`);
  if (result.data) {
    console.log(`  Data:     ${JSON.stringify(result.data, null, 2).slice(0, 200)}`);
  }
  if (result.error) {
    console.log(`  Error:    ${result.error}`);
  }
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 87: Output Parsing & Recovery Demo");
  console.log("  Flexible LLM Response Parsing");
  console.log("===========================================\n");

  const parser = new OutputParser();

  // --- Test 1: Valid JSON (direct parse) ---
  const test1 = `{"title": "10 Fitness Tips", "hook": "Transform your body in 30 days", "hashtags": ["#fitness", "#health"]}`;
  printResult("Test 1: Valid JSON", parser.parse(test1));

  // --- Test 2: JSON in markdown code block ---
  const test2 = `Here's the content plan:

\`\`\`json
{
  "title": "Content Strategy 2024",
  "pillars": ["education", "entertainment", "engagement"],
  "frequency": "3x per week"
}
\`\`\`

Let me know if you want changes!`;
  printResult("Test 2: JSON in markdown code block", parser.parse(test2));

  // --- Test 3: JSON buried in natural language ---
  const test3 = `Sure! Based on your brand analysis, here's what I recommend:

The optimal strategy would be {"platform": "Instagram", "postType": "carousel", "bestTime": "9am EST", "hashtags": 15} which aligns with current trends.

Hope that helps!`;
  printResult("Test 3: JSON in natural language", parser.parse(test3));

  // --- Test 4: Partial/malformed JSON (should fail gracefully) ---
  const test4 = `{"title": "My Post", "content": "This is great content", "tags": ["social"`;
  printResult("Test 4: Partial JSON (missing close)", parser.parse(test4));

  // --- Test 5: Natural language with extractable fields ---
  const test5 = `Title: My Awesome Post
Hook: Check this out — you won't believe the results
Hashtags: #fitness #health #motivation
Platform: Instagram
Tone: Inspirational`;
  printResult("Test 5: Natural language fields", parser.parse(test5));

  // --- Test 6: extractFields method ---
  console.log("\n--- Test 6: extractFields() ---");
  const fields = parser.extractFields(test5, [
    "Title",
    "Hook",
    "Hashtags",
    "Platform",
    "Tone",
  ]);
  for (const [key, value] of Object.entries(fields)) {
    console.log(`  ${key}: ${value}`);
  }

  // --- Test 7: Mixed format with bold fields ---
  const test7 = `**Title**: Social Media Mastery
**Author**: Marketing Team
**Status**: Published`;
  console.log("\n--- Test 7: Bold field extraction ---");
  const boldFields = parser.extractFields(test7, [
    "Title",
    "Author",
    "Status",
  ]);
  for (const [key, value] of Object.entries(boldFields)) {
    console.log(`  ${key}: ${value}`);
  }

  console.log("\n=== Demo complete ===");
}

main().catch(console.error);
