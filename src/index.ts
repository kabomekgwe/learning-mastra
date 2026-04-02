// ============================================
// Chapter 04: Structured Output - Type-Safe Agent Responses
// File: src/index.ts
// ============================================
//
// This chapter demonstrates structured output — forcing the LLM to return
// JSON matching a Zod schema instead of free-form text.
//
// KEY CONCEPTS:
// 1. structuredOutput option — Pass { schema } to generate()/stream()
// 2. response.object — The validated, typed structured data
// 3. Type safety — TypeScript knows the exact shape of the response
// 4. response.text still contains the raw text (JSON string)

import { mastra } from "./mastra/index.js";
import { contentBriefSchema, type ContentBrief } from "./schemas/content-brief.js";
import { formatBrief } from "./utils/format-brief.js";

async function main() {
  console.log("===========================================");
  console.log(" Chapter 04: Structured Output");
  console.log("===========================================\n");

  const agent = mastra.getAgent("brief-agent");
  console.log(`✓ Agent loaded: "${agent.name}"\n`);

  // Define the content request
  const topic = "AI-powered fitness coaching apps";
  const platform = "Instagram";

  console.log(`📋 Generating content brief...`);
  console.log(`   Topic: "${topic}"`);
  console.log(`   Platform: ${platform}\n`);

  // Call generate() with the `structuredOutput` option.
  //
  // KEY API:
  //   agent.generate(messages, { structuredOutput: { schema } })
  //
  // The `schema` is a Zod schema that defines the exact JSON shape
  // the LLM must return. Mastra handles:
  // 1. Adding schema instructions to the prompt
  // 2. Constraining the LLM's output format
  // 3. Validating the response against the schema
  // 4. Typing the response.object with z.infer<typeof schema>
  const response = await agent.generate(
    `Create a content brief for the topic "${topic}" targeting ${platform}.
     The target audience is health-conscious millennials aged 25-35.`,
    {
      structuredOutput: {
        // The Zod schema — the LLM must return JSON matching this shape.
        schema: contentBriefSchema,
      },
    }
  );

  // response.object contains the parsed, validated, TYPED data.
  // TypeScript knows this is ContentBrief (inferred from the schema).
  // If the LLM returned invalid JSON, this would be undefined.
  const brief: ContentBrief | undefined = response.object;

  if (brief) {
    // We can now use the typed data with full IntelliSense
    console.log(formatBrief(brief));

    // Demonstrate type safety — TypeScript knows all these fields exist
    console.log("\n📊 Brief Analysis (type-safe access):");
    console.log(`   Content type: ${brief.contentType}`);
    console.log(`   Tone: ${brief.tone}`);
    console.log(`   Hashtag count: ${brief.hashtags.length}`);
    console.log(`   Key points: ${brief.keyPoints.length}`);
    console.log(`   Engagement prediction: ${brief.estimatedEngagement}/10`);
  } else {
    // This happens when the LLM fails to produce valid JSON.
    // The raw text is still available for debugging.
    console.log("⚠️  Failed to generate structured output.");
    console.log("   Raw text:", response.text);
  }

  // Token usage
  if (response.usage) {
    console.log(
      `\n📊 Tokens: ${response.usage.inputTokens ?? 0} in / ${response.usage.outputTokens ?? 0} out`
    );
  }

  // ─── Demo 2: Generate multiple briefs for different platforms ───
  console.log("\n\n===========================================");
  console.log(" Generating briefs for multiple platforms...");
  console.log("===========================================\n");

  const platforms = ["Twitter", "LinkedIn", "TikTok"];

  for (const p of platforms) {
    console.log(`⏳ Generating ${p} brief...`);

    const platformResponse = await agent.generate(
      `Create a content brief for "${topic}" on ${p}. Target: fitness enthusiasts.`,
      { structuredOutput: { schema: contentBriefSchema } }
    );

    if (platformResponse.object) {
      const b = platformResponse.object;
      console.log(`   ✓ ${p}: "${b.title}" (${b.contentType}, ${b.tone}, ${b.estimatedEngagement}/10)`);
    } else {
      console.log(`   ✗ ${p}: Failed to generate structured brief`);
    }
  }

  console.log("\n✅ Chapter 04 complete! Your agent returns typed, structured data.");
  console.log("   Next up: Chapter 05 — Workflows: Orchestrating Multi-Step Pipelines");
}

main().catch((error) => {
  console.error("\n❌ Error:", error.message);
  if (error.message?.includes("API key") || error.message?.includes("401")) {
    console.error("\n💡 Hint: Set OLLAMA_API_KEY in your .env file.");
  }
  process.exit(1);
});
