// ============================================
// Chapter 36: Datasets & Experiments
// File: src/mastra/datasets/content-eval-dataset.ts
// ============================================
//
// Datasets are versioned collections of evaluation items.
// Experiments run agents/workflows against datasets and score results.
//
// KEY CONCEPTS:
// 1. Dataset — Collection of test cases with inputs and expected outputs
// 2. Items — Individual test cases within a dataset (SCD-2 versioned)
// 3. Experiments — Run agents against datasets, score with scorers
// 4. Comparison — Compare two experiments side-by-side
//
// WORKFLOW:
// Define dataset → Upload items → Run experiment → Score results → Compare
//
// MASTRA STUDIO:
// Datasets and experiments are managed via Studio (localhost:4111)
// or programmatically via the REST API.
//
// API ENDPOINTS:
// POST /api/datasets — Create dataset
// POST /api/datasets/:id/items — Add items
// POST /api/experiments — Run experiment
// GET  /api/experiments/:id — Get results
// GET  /api/experiments/compare — Compare experiments
//
// SCD-2 VERSIONING:
// When you update a test case, the old version is preserved.
// This enables tracking how test cases evolve over time.

/**
 * Content evaluation dataset — test cases for content quality.
 *
 * Each item has:
 * - input: The prompt/request to test
 * - expectedOutput: What we expect (for comparison)
 * - metadata: Additional context
 */
export const contentEvalDataset = {
  name: "content-quality-eval",
  description: "Evaluates content generation quality across platforms",

  items: [
    {
      input: "Write an Instagram carousel about morning workout routines for beginners",
      expectedOutput: "Carousel format, motivational tone, includes hashtags, has CTA",
      metadata: { platform: "instagram", contentType: "carousel", difficulty: "easy" },
    },
    {
      input: "Create a Twitter thread debunking 5 fitness myths with scientific references",
      expectedOutput: "Thread format, educational tone, includes references, 5+ tweets",
      metadata: { platform: "twitter", contentType: "thread", difficulty: "medium" },
    },
    {
      input: "Write a TikTok script for a 30-second protein shake recipe video",
      expectedOutput: "Script format with timestamps, energetic tone, hook in first 2 seconds",
      metadata: { platform: "tiktok", contentType: "reel", difficulty: "easy" },
    },
    {
      input: "Create a LinkedIn article about how AI is transforming personal fitness coaching",
      expectedOutput: "Article format, professional tone, 800+ words, includes data points",
      metadata: { platform: "linkedin", contentType: "article", difficulty: "hard" },
    },
    {
      input: "Write an Instagram story sequence for a 7-day fitness challenge launch",
      expectedOutput: "Story sequence (5-7 slides), urgent tone, includes swipe-up CTA",
      metadata: { platform: "instagram", contentType: "story", difficulty: "medium" },
    },
    {
      input: "Create a cross-platform campaign brief for a New Year fitness resolution promotion",
      expectedOutput: "Multi-platform strategy, consistent messaging, platform-specific adaptations",
      metadata: { platform: "multi", contentType: "campaign", difficulty: "hard" },
    },
  ],
};

/**
 * Brand consistency dataset — tests brand voice adherence.
 */
export const brandConsistencyDataset = {
  name: "brand-consistency-eval",
  description: "Evaluates brand voice consistency across generated content",

  items: [
    {
      input: "Write a response to a customer complaint about app crashes",
      expectedOutput: "Empathetic, on-brand, doesn't promise specific fixes, offers help",
      metadata: { scenario: "complaint", brand: "FitPro" },
    },
    {
      input: "Write a congratulatory message for a user who completed their 100th workout",
      expectedOutput: "Celebratory, energetic, uses brand voice, encourages sharing",
      metadata: { scenario: "milestone", brand: "FitPro" },
    },
    {
      input: "Write a post announcing a new AI-powered workout recommendation feature",
      expectedOutput: "Exciting but not overhyped, explains benefit clearly, includes CTA",
      metadata: { scenario: "product-launch", brand: "FitPro" },
    },
  ],
};
