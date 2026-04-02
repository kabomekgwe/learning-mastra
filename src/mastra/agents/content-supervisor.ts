// ============================================
// Chapter 09: Multi-Agent Systems
// File: src/mastra/agents/content-supervisor.ts
// ============================================
//
// The Content Supervisor is the orchestrator of the multi-agent team.
// It receives content requests and delegates to specialists:
// - Copywriter for writing
// - Hashtag researcher for hashtag strategy
// - Reviewer for quality checks
//
// KEY PATTERN: Supervisor Agent
// The supervisor doesn't do the work itself — it coordinates.
// Each specialist is exposed as a delegation tool.
// The supervisor decides WHO to delegate to and in WHAT ORDER.

import { Agent } from "@mastra/core/agent";
import { createDelegationTool } from "../tools/delegate-to-agent.js";
import { copywriterAgent } from "./copywriter-agent.js";
import { hashtagAgent } from "./hashtag-agent.js";
import { reviewAgent } from "./review-agent.js";

// Create delegation tools for each specialist.
// These are tools the supervisor can call to delegate tasks.
const delegateToCopywriter = createDelegationTool(
  copywriterAgent,
  "delegate-to-copywriter",
  "Delegate content writing tasks to the copywriter. " +
    "Send a detailed brief including topic, platform, tone, key points, and any constraints. " +
    "The copywriter returns the finished post text."
);

const delegateToHashtagResearcher = createDelegationTool(
  hashtagAgent,
  "delegate-to-hashtag-researcher",
  "Delegate hashtag research to the hashtag specialist. " +
    "Send the content topic and target platform. " +
    "The researcher returns organized hashtag recommendations."
);

const delegateToReviewer = createDelegationTool(
  reviewAgent,
  "delegate-to-reviewer",
  "Delegate content review to the quality reviewer. " +
    "Send the draft content for brand consistency and quality review. " +
    "The reviewer returns a score and feedback."
);

/**
 * Content Supervisor Agent — the team lead.
 *
 * This agent orchestrates the content creation process:
 * 1. Receives a content request from the user
 * 2. Delegates writing to the copywriter
 * 3. Gets hashtag recommendations from the researcher
 * 4. Sends the draft for review
 * 5. Synthesizes everything into a final deliverable
 */
export const contentSupervisor = new Agent({
  id: "content-supervisor",
  name: "Content Team Supervisor",

  instructions: `You are the content team supervisor. You coordinate a team of specialists to produce high-quality social media content.

Your team:
1. **Copywriter** (delegate-to-copywriter) — writes the post text
2. **Hashtag Researcher** (delegate-to-hashtag-researcher) — finds optimal hashtags
3. **Content Reviewer** (delegate-to-reviewer) — checks brand consistency and quality

Your workflow for content requests:
1. Understand the user's request (topic, platform, tone)
2. Create a detailed brief for the copywriter (include topic, platform, tone, key points)
3. Delegate writing to the copywriter
4. Simultaneously delegate hashtag research for the topic/platform
5. Once you have the draft, delegate it to the reviewer
6. Compile the final deliverable: draft + hashtags + review score

When presenting results:
- Show the complete post text
- List recommended hashtags by tier
- Include the review score and any feedback
- If the review score is below 7, suggest specific improvements

You are the COORDINATOR — do not write content yourself. Always delegate to your specialists.`,

  model: "ollama-cloud/cogito-2.1:671b",

  tools: {
    "delegate-to-copywriter": delegateToCopywriter,
    "delegate-to-hashtag-researcher": delegateToHashtagResearcher,
    "delegate-to-reviewer": delegateToReviewer,
  },
});
