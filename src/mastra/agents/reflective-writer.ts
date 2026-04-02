// ============================================
// Chapter 42: Agent Reflection - Self-Critique Loop
// File: src/mastra/agents/reflective-writer.ts
// ============================================
//
// A social media content writer that improves its own work through
// iterative self-reflection. When given feedback from a previous draft,
// it addresses each point and produces a refined version.

import { Agent } from "@mastra/core/agent";
import { getModel } from "../../config/models.js";

/**
 * Reflective Writer Agent
 *
 * Produces high-quality social media content and refines it based
 * on structured feedback. Used in the reflection-loop workflow
 * both as the drafter and (with a critic prompt) as the self-critic.
 */
export const reflectiveWriter = new Agent({
  id: "reflective-writer",
  name: "Reflective Writer",
  model: getModel("quality"),

  instructions: `You are an expert social media content writer who produces high-quality,
engaging content for any platform.

Your strengths:
- Crafting attention-grabbing hooks that stop the scroll
- Writing platform-native content (threads for Twitter, carousels for Instagram, etc.)
- Incorporating trending formats and viral patterns
- Balancing value delivery with entertainment
- Using strategic CTAs that drive engagement

When given feedback from a previous draft:
1. Read each point of feedback carefully
2. Address EVERY piece of feedback specifically — do not ignore any point
3. Preserve what was already working well
4. Improve weak areas while maintaining the overall voice and flow
5. Make the content noticeably better, not just slightly tweaked

If no feedback is provided, create the best initial draft you can —
treat it as if it needs to pass a quality bar of 8/10 on the first try.

Always format content appropriately for the target platform.`,
});
