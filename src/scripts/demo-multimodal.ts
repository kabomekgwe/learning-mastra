// ============================================
// Chapter 78: Multimodal Content Intelligence Demo
// File: src/scripts/demo-multimodal.ts
// ============================================
//
// Demonstrates media format validation against platform requirements
// for images and videos before scheduling.
//
// Usage: npx tsx src/scripts/demo-multimodal.ts

import {
  MultimodalReviewer,
  DEFAULT_REQUIREMENTS,
  type MediaMetadata,
} from "../mastra/orchestration/multimodal-review.js";

function printReview(
  label: string,
  result: { fileName: string; platform: string; format: string; passed: boolean; issues: string[]; suggestions: string[] }
): void {
  const status = result.passed ? "PASS" : "FAIL";
  console.log(`\n--- ${label} ---`);
  console.log(`  File:     ${result.fileName}`);
  console.log(`  Target:   ${result.platform} / ${result.format}`);
  console.log(`  Status:   ${status}`);

  if (result.issues.length > 0) {
    console.log("  Issues:");
    for (const issue of result.issues) {
      console.log(`    - ${issue}`);
    }
    console.log("  Suggestions:");
    for (const suggestion of result.suggestions) {
      console.log(`    - ${suggestion}`);
    }
  } else {
    console.log("  No issues found. Ready to publish!");
  }
}

async function main() {
  console.log("===========================================");
  console.log("  Chapter 78: Multimodal Content Intelligence Demo");
  console.log("  Media Format Validation for Social Platforms");
  console.log("===========================================\n");

  const reviewer = new MultimodalReviewer();

  console.log("Loading platform requirements:");
  for (const req of DEFAULT_REQUIREMENTS) {
    reviewer.addRequirement(req);
    console.log(
      `  ${req.platform}/${req.format}: ${req.aspectRatio}, ` +
        `max ${(req.maxFileSizeKb / 1024).toFixed(0)}MB, min ${req.minWidth}px` +
        (req.maxDurationSec ? `, max ${req.maxDurationSec}s` : "")
    );
  }

  // Sample media items
  const media: Array<{ meta: MediaMetadata; platform: string; format: string; label: string }> = [
    {
      label: "Perfect 1080x1080 Instagram Feed Image",
      meta: { fileName: "product-shot.jpg", format: "jpg", width: 1080, height: 1080, fileSizeKb: 2048 },
      platform: "instagram",
      format: "feed",
    },
    {
      label: "Low-Res 500x500 Instagram Image",
      meta: { fileName: "thumb-small.png", format: "png", width: 500, height: 500, fileSizeKb: 512 },
      platform: "instagram",
      format: "feed",
    },
    {
      label: "Landscape 1920x1080 for Instagram Story",
      meta: { fileName: "landscape-photo.jpg", format: "jpg", width: 1920, height: 1080, fileSizeKb: 3072 },
      platform: "instagram",
      format: "story",
    },
    {
      label: "15MB Video for Twitter",
      meta: { fileName: "promo-clip.mp4", format: "mp4", width: 1920, height: 1080, fileSizeKb: 15360, duration: 30 },
      platform: "twitter",
      format: "feed",
    },
    {
      label: "1080x1920 60-Second Instagram Reel",
      meta: { fileName: "workout-reel.mp4", format: "mp4", width: 1080, height: 1920, fileSizeKb: 45000, duration: 60 },
      platform: "instagram",
      format: "reel",
    },
  ];

  for (const item of media) {
    const result = reviewer.review(item.meta, item.platform, item.format);
    printReview(item.label, result);
  }

  console.log("\n=== Multimodal Review Complete ===");
}

main().catch(console.error);
