// ============================================
// Chapter 04: Structured Output - Type-Safe Agent Responses
// File: src/utils/format-brief.ts
// ============================================
//
// Utility for pretty-printing a ContentBrief to the terminal.
// Because we have typed structured output, we can format it precisely —
// we know exactly what fields exist and their types.

import type { ContentBrief } from "../schemas/content-brief.js";

/**
 * Formats a ContentBrief as a readable terminal table.
 *
 * This is only possible because structured output gives us a typed object
 * instead of free-form text. We can access every field with full type safety.
 */
export function formatBrief(brief: ContentBrief): string {
  const divider = "─".repeat(50);

  const lines = [
    `\n┌${divider}┐`,
    `│ 📋 CONTENT BRIEF`,
    `├${divider}┤`,
    `│ Title: ${brief.title}`,
    `│ Type:  ${brief.contentType} | Tone: ${brief.tone}`,
    `│ Engagement Prediction: ${"★".repeat(brief.estimatedEngagement)}${"☆".repeat(10 - brief.estimatedEngagement)} (${brief.estimatedEngagement}/10)`,
    `├${divider}┤`,
    `│ 🎯 Hook:`,
    `│   "${brief.hook}"`,
    `├${divider}┤`,
    `│ 📝 Key Points:`,
    ...brief.keyPoints.map((point, i) => `│   ${i + 1}. ${point}`),
    `├${divider}┤`,
    `│ #️⃣  Hashtags:`,
    `│   ${brief.hashtags.join("  ")}`,
    `├${divider}┤`,
    `│ 👥 Target Audience:`,
    `│   ${brief.targetAudience}`,
    `├${divider}┤`,
    `│ 📣 Call to Action:`,
    `│   "${brief.callToAction}"`,
    `└${divider}┘`,
  ];

  return lines.join("\n");
}
