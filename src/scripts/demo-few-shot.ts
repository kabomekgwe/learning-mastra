// ============================================
// Chapter 85: Few-Shot Example Injection Demo
// File: src/scripts/demo-few-shot.ts
// ============================================
//
// Demonstrates dynamic example selection from a bank to inject
// into agent prompts based on relevance scoring.
//
// Usage: npx tsx src/scripts/demo-few-shot.ts

import {
  FewShotBank,
  type ExampleSelection,
} from "../mastra/orchestration/few-shot-bank.js";

function printSelection(label: string, selection: ExampleSelection): void {
  console.log(`\n--- ${label} ---`);
  console.log(`  Selected: ${selection.examples.length} examples`);
  console.log(`  Estimated tokens: ${selection.totalTokens}`);
  for (const ex of selection.examples) {
    const score = selection.matchScores.get(ex.id) ?? 0;
    console.log(
      `  [${ex.id}] score=${score.toFixed(2)} tags=[${ex.tags.join(", ")}]`
    );
    console.log(`    Input:  ${ex.input.slice(0, 80)}...`);
    console.log(`    Output: ${ex.output.slice(0, 80)}...`);
  }
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 85: Few-Shot Example Injection Demo");
  console.log("  Dynamic Example Selection for Agent Prompts");
  console.log("===========================================\n");

  const bank = new FewShotBank();

  // --- Add examples to the bank ---
  console.log("--- Loading example bank (8 examples) ---\n");

  bank.addMany([
    // Instagram captions
    {
      input: "Write an Instagram caption for a sunset photo",
      output:
        "Golden hour hits different when you stop to breathe it in. These moments remind me why slowing down is the ultimate flex. #GoldenHour #SunsetVibes #PresentMoment",
      tags: ["instagram", "caption"],
      quality: 9,
    },
    {
      input: "Create an Instagram caption for a new product launch",
      output:
        "It's finally here. 6 months of late nights, endless iterations, and one obsession: making this perfect for YOU. Drop a fire emoji if you're ready. Link in bio.",
      tags: ["instagram", "caption"],
      quality: 8,
    },
    {
      input: "Instagram caption for a fitness transformation",
      output:
        "365 days ago I couldn't do a single pull-up. Today? 20 in a row. The secret? Showing up when I didn't feel like it. Your future self is watching. #FitnessJourney",
      tags: ["instagram", "caption"],
      quality: 9,
    },
    // Twitter tweets
    {
      input: "Write a tweet about productivity",
      output:
        "Unpopular opinion: the most productive thing you can do today is cancel a meeting that should've been an email.",
      tags: ["twitter", "short"],
      quality: 8,
    },
    {
      input: "Tweet about a tech trend",
      output:
        "AI won't replace you. A person using AI will. The question isn't whether to adopt — it's how fast you can learn.",
      tags: ["twitter", "short"],
      quality: 7,
    },
    // LinkedIn posts
    {
      input: "Write a LinkedIn post about leadership lessons",
      output:
        "The best leader I ever had did something counterintuitive: she admitted when she was wrong. In front of the whole team. Every single time.\n\nThat vulnerability didn't make her weak. It made her magnetic. People ran through walls for her because they trusted her.\n\n3 things she taught me about leadership:\n1. Transparency beats perfection\n2. Listening is a superpower\n3. Your team's growth IS your KPI\n\nWhat's the best leadership lesson you've learned?",
      tags: ["linkedin", "professional"],
      quality: 9,
    },
    {
      input: "LinkedIn post about career change",
      output:
        "I left a $200K job to start from scratch. Everyone said I was crazy.\n\n12 months later, I make less money but I've never been more fulfilled. Here's what nobody tells you about career pivots:\n\n- The first 3 months are terrifying\n- Month 6 is when you start finding your groove\n- By month 12, you can't imagine going back\n\nIf you're considering a change, the risk of staying might be greater than the risk of leaving.",
      tags: ["linkedin", "professional"],
      quality: 8,
    },
    // TikTok
    {
      input: "Write a TikTok description for a cooking hack video",
      output:
        "wait till the end... this hack changed my whole morning routine fr fr. save this for later! #CookingHack #FoodTok #LifeHack",
      tags: ["tiktok", "casual"],
      quality: 7,
    },
  ]);

  console.log(`Bank loaded with ${bank.getAll().length} examples\n`);

  // --- Test 1: Instagram query ---
  const instagramSelection = bank.select(
    "Write an Instagram caption about yoga",
    { maxExamples: 3 }
  );
  printSelection("Query: Instagram caption about yoga", instagramSelection);

  // --- Test 2: LinkedIn query ---
  const linkedinSelection = bank.select(
    "Draft a LinkedIn thought leadership post",
    { maxExamples: 3 }
  );
  printSelection(
    "Query: LinkedIn thought leadership post",
    linkedinSelection
  );

  // --- Test 3: Show formatted prompt ---
  console.log("\n--- Formatted Prompt (Instagram selection) ---");
  const formatted = bank.formatForPrompt(instagramSelection);
  console.log(formatted);

  // --- Test 4: Filter by tags ---
  console.log("--- Filter by tags: ['twitter'] ---");
  const twitterExamples = bank.getByTags(["twitter"]);
  console.log(`  Found ${twitterExamples.length} twitter examples`);
  for (const ex of twitterExamples) {
    console.log(`  [${ex.id}] ${ex.input.slice(0, 60)}...`);
  }

  // --- Test 5: Token budget constraint ---
  console.log("\n--- Token budget test (max 200 tokens) ---");
  const constrained = bank.select("Write a social media post", {
    maxExamples: 5,
    maxTokens: 200,
  });
  printSelection("Budget-constrained selection", constrained);

  console.log("\n=== Demo complete ===");
}

main().catch(console.error);
