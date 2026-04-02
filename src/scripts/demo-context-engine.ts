// ============================================
// Chapter 67: Context Engineering Demo
// File: src/scripts/demo-context-engine.ts
// ============================================
//
// Demonstrates structured context window management with
// budget allocation, priority layers, and compression.
//
// Usage: npx tsx src/scripts/demo-context-engine.ts

import { ContextEngine, type BuiltContext } from "../mastra/orchestration/context-engine.js";

function logBuildResult(label: string, result: BuiltContext): void {
  console.log(`  📊 ${label}`);
  console.log(`     Total tokens used: ${result.totalTokens}`);
  console.log(`     Included:    ${result.includedSections.join(", ") || "none"}`);
  console.log(`     Compressed:  ${result.compressedSections.join(", ") || "none"}`);
  console.log(`     Dropped:     ${result.droppedSections.join(", ") || "none"}`);
  console.log();
  console.log("  --- Built Context Preview (first 500 chars) ---");
  console.log(`  ${result.text.slice(0, 500).replace(/\n/g, "\n  ")}`);
  console.log();
}

async function main() {
  console.log("═══════════════════════════════════════════");
  console.log("  Chapter 67: Context Engineering Demo");
  console.log("  Structured Context Window Management");
  console.log("═══════════════════════════════════════════\n");

  // --- Scenario 1: Comfortable budget (2000 tokens) ---
  console.log("🔹 Scenario 1: 2000 token budget\n");

  const engine = new ContextEngine(2000);

  engine.addSection({
    name: "system",
    content:
      "You are a social media content strategist for FitLife, a health and wellness brand. " +
      "Always maintain a positive, encouraging tone. Focus on actionable advice. " +
      "Never make medical claims. Prioritize engagement and community building.",
    priority: 1,
    maxTokens: 200,
    compressible: false,
  });

  engine.addSection({
    name: "brand-profile",
    content:
      "Brand: FitLife | Voice: Energetic, authentic, inclusive | Values: Health, community, science-backed advice | " +
      "Target audience: Health-conscious millennials aged 25-40 | Platforms: Instagram, TikTok, Twitter | " +
      "Posting cadence: 2x daily Instagram, 3x daily Twitter, 1x daily TikTok | " +
      "Aesthetic: Clean, bright, lifestyle photography | Hashtag style: 3-5 branded + 2-3 trending | " +
      "Avoid: Fad diets, body shaming, unsubstantiated health claims, competitor bashing",
    priority: 2,
    maxTokens: 400,
    compressible: false,
  });

  engine.addSection({
    name: "task",
    content:
      "Create an Instagram carousel post about morning stretching routines. " +
      "Include 5 slides with captions, a main caption with CTA, and relevant hashtags. " +
      "The target engagement rate is >3%. Reference the trending #MorningRoutine tag.",
    priority: 3,
    maxTokens: 300,
    compressible: false,
  });

  engine.addSection({
    name: "conversation-history",
    content:
      "User: Can we do a post about stretching?\n" +
      "Agent: Great idea! Morning or evening stretching?\n" +
      "User: Morning - our audience loves morning routines\n" +
      "Agent: Perfect. Carousel or single image?\n" +
      "User: Carousel, 5 slides\n" +
      "Agent: I'll draft a 5-slide carousel about morning stretching.\n" +
      "User: Make sure to include a strong CTA\n" +
      "Agent: Noted — I'll add a save/share CTA at the end.\n" +
      "User: Also reference the trending morning routine hashtag\n" +
      "Agent: Will incorporate #MorningRoutine. Starting draft now.",
    priority: 4,
    maxTokens: 800,
    compressible: true,
  });

  engine.addSection({
    name: "retrieved-knowledge",
    content:
      "RAG Results: Morning stretching reduces injury risk by 30% (Journal of Sports Medicine, 2024). " +
      "Top performing carousel posts use: numbered slides, bold text overlays, before/after framing. " +
      "FitLife's best performing post last month: 'Morning Yoga Flow' carousel (4.2% engagement). " +
      "Competitor @WellnessDaily posted a similar carousel 3 days ago (2.8K likes). " +
      "Instagram algorithm currently favors carousels with 5-7 slides and save-worthy content. " +
      "Best posting times for FitLife audience: 6:30 AM and 7:15 PM EST.",
    priority: 5,
    maxTokens: 600,
    compressible: true,
  });

  engine.addSection({
    name: "trending-data",
    content:
      "#MorningRoutine: 2.1M posts this week (+500% vs last week). " +
      "#StretchDaily: 340K posts, growing. #FitnessMotivation: evergreen, 45M posts. " +
      "#WellnessJourney: 12M posts, stable. #HealthyHabits: 28M posts, slight decline. " +
      "Audio trend: 'Sunrise meditation' sounds trending on Reels. " +
      "Format trend: 'POV' carousels outperforming standard layouts by 2x. " +
      "Color trend: Warm earth tones performing well in wellness niche.",
    priority: 6,
    maxTokens: 500,
    compressible: true,
  });

  const result1 = engine.build();
  logBuildResult("2000 token budget", result1);

  // --- Scenario 2: Tight budget (1000 tokens) ---
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Scenario 2: 1000 token budget (aggressive compression)\n");

  const tightEngine = new ContextEngine(1000);

  // Re-add same sections to the tight engine
  tightEngine.addSection({
    name: "system",
    content:
      "You are a social media content strategist for FitLife, a health and wellness brand. " +
      "Always maintain a positive, encouraging tone. Focus on actionable advice.",
    priority: 1,
    maxTokens: 200,
    compressible: false,
  });

  tightEngine.addSection({
    name: "brand-profile",
    content:
      "Brand: FitLife | Voice: Energetic, authentic, inclusive | Values: Health, community, science-backed advice | " +
      "Target audience: Health-conscious millennials aged 25-40 | Platforms: Instagram, TikTok, Twitter",
    priority: 2,
    maxTokens: 400,
    compressible: false,
  });

  tightEngine.addSection({
    name: "task",
    content:
      "Create an Instagram carousel post about morning stretching routines. " +
      "Include 5 slides with captions, a main caption with CTA, and relevant hashtags.",
    priority: 3,
    maxTokens: 300,
    compressible: false,
  });

  tightEngine.addSection({
    name: "conversation-history",
    content:
      "User: Can we do a post about stretching?\nAgent: Great idea! Morning or evening?\n" +
      "User: Morning - our audience loves morning routines\nAgent: Carousel or single?\n" +
      "User: Carousel, 5 slides with strong CTA\nAgent: Will do plus #MorningRoutine.",
    priority: 4,
    maxTokens: 800,
    compressible: true,
  });

  tightEngine.addSection({
    name: "retrieved-knowledge",
    content:
      "Morning stretching reduces injury risk by 30%. Top carousels use numbered slides and bold overlays. " +
      "FitLife best post last month: Morning Yoga Flow (4.2% engagement). " +
      "Instagram favors carousels with 5-7 slides. Best times: 6:30 AM and 7:15 PM EST.",
    priority: 5,
    maxTokens: 600,
    compressible: true,
  });

  tightEngine.addSection({
    name: "trending-data",
    content:
      "#MorningRoutine: 2.1M posts (+500%). #StretchDaily: 340K growing. " +
      "#FitnessMotivation: 45M evergreen. POV carousels outperforming 2x. Warm earth tones trending.",
    priority: 6,
    maxTokens: 500,
    compressible: true,
  });

  const result2 = tightEngine.build();
  logBuildResult("1000 token budget", result2);

  // --- Comparison ---
  console.log("─────────────────────────────────────────\n");
  console.log("🔹 Comparison Summary\n");
  console.log(`  Budget 2000: ${result1.includedSections.length + result1.compressedSections.length} sections included, ${result1.droppedSections.length} dropped`);
  console.log(`  Budget 1000: ${result2.includedSections.length + result2.compressedSections.length} sections included, ${result2.droppedSections.length} dropped`);
  console.log();
  console.log("  ✅ Context engineering ensures highest-priority context always survives.");
  console.log("  ✅ Compressible sections degrade gracefully under pressure.");
  console.log("  ✅ Non-compressible sections are either fully included or dropped.\n");
}

main().catch(console.error);
