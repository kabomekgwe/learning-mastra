// ============================================
// Chapter 03: Tools - Giving Agents Real-World Capabilities
// File: src/mastra/tools/posting-time.ts
// ============================================
//
// This tool returns optimal posting times for a given platform and audience.
// Demonstrates tools with enum-heavy inputs and table-like output data.

import { createTool } from "@mastra/core/tools";
import { z } from "zod";

/**
 * Tool: Get Best Posting Time
 *
 * Returns optimal posting times based on platform, audience type, and timezone.
 * The LLM calls this when the user asks about scheduling, best times to post,
 * or when building a content calendar.
 */
export const postingTimeTool = createTool({
  id: "get-best-posting-time",

  description:
    "Get the optimal posting times for a social media platform based on audience type " +
    "and timezone. Returns the best days and times to post for maximum engagement. " +
    "Use this when the user asks about scheduling, best times to post, " +
    "or when planning a content calendar.",

  inputSchema: z.object({
    platform: z
      .enum(["twitter", "instagram", "linkedin", "tiktok"])
      .describe("The social media platform"),
    audienceType: z
      .enum(["b2b", "b2c", "general", "tech", "lifestyle"])
      .optional()
      .default("general")
      .describe("The target audience type"),
    timezone: z
      .string()
      .optional()
      .default("UTC")
      .describe('Timezone for the posting times (e.g., "America/New_York", "UTC")'),
  }),

  outputSchema: z.object({
    platform: z.string(),
    audienceType: z.string(),
    timezone: z.string(),
    bestTimes: z.array(
      z.object({
        day: z.string().describe("Day of the week"),
        time: z.string().describe("Optimal posting time (HH:MM format)"),
        engagementScore: z
          .number()
          .describe("Relative engagement score (1-10)"),
        reasoning: z.string().describe("Why this time works well"),
      })
    ),
    generalTip: z.string().describe("General scheduling advice for this platform"),
  }),

  execute: async (inputData) => {
    // Posting time data organized by platform and audience type.
    // In production, this would come from analytics data and ML models.
    // Chapter 22 will build real analytics-driven scheduling.
    const scheduleData: Record<
      string,
      Record<
        string,
        {
          times: Array<{
            day: string;
            time: string;
            engagementScore: number;
            reasoning: string;
          }>;
          tip: string;
        }
      >
    > = {
      twitter: {
        general: {
          times: [
            { day: "Tuesday", time: "09:00", engagementScore: 9, reasoning: "Peak morning commute browsing time" },
            { day: "Wednesday", time: "12:00", engagementScore: 8, reasoning: "Lunch break engagement spike" },
            { day: "Thursday", time: "15:00", engagementScore: 8, reasoning: "Afternoon productivity break" },
            { day: "Friday", time: "10:00", engagementScore: 7, reasoning: "End-of-week casual browsing" },
          ],
          tip: "Twitter engagement peaks midweek. Threads perform best Tuesday-Thursday mornings.",
        },
        b2b: {
          times: [
            { day: "Tuesday", time: "08:00", engagementScore: 9, reasoning: "Decision-makers check feeds before meetings" },
            { day: "Wednesday", time: "10:00", engagementScore: 9, reasoning: "Midweek strategic content performs best" },
            { day: "Thursday", time: "14:00", engagementScore: 7, reasoning: "Afternoon thought leadership engagement" },
          ],
          tip: "B2B Twitter works best Tuesday-Thursday before noon. Avoid weekends entirely.",
        },
      },
      instagram: {
        general: {
          times: [
            { day: "Monday", time: "11:00", engagementScore: 8, reasoning: "Monday motivation content performs well" },
            { day: "Wednesday", time: "14:00", engagementScore: 9, reasoning: "Midweek peak — users browse during breaks" },
            { day: "Friday", time: "10:00", engagementScore: 8, reasoning: "TGIF content and weekend previews" },
            { day: "Sunday", time: "19:00", engagementScore: 7, reasoning: "Evening wind-down scrolling" },
          ],
          tip: "Instagram Reels get 2x reach in the first hour. Post when your audience is most active.",
        },
        lifestyle: {
          times: [
            { day: "Saturday", time: "09:00", engagementScore: 9, reasoning: "Weekend morning inspiration browsing" },
            { day: "Wednesday", time: "12:00", engagementScore: 8, reasoning: "Midweek escape content" },
            { day: "Sunday", time: "18:00", engagementScore: 8, reasoning: "Sunday self-care and planning time" },
          ],
          tip: "Lifestyle content peaks on weekends. Use Stories for real-time, Reels for evergreen.",
        },
      },
      linkedin: {
        general: {
          times: [
            { day: "Tuesday", time: "07:30", engagementScore: 9, reasoning: "Early morning professional reading time" },
            { day: "Wednesday", time: "08:00", engagementScore: 9, reasoning: "Peak LinkedIn day globally" },
            { day: "Thursday", time: "12:00", engagementScore: 8, reasoning: "Lunch break professional networking" },
          ],
          tip: "LinkedIn is a weekday platform. Tuesday-Thursday mornings dominate. Never post weekends.",
        },
        b2b: {
          times: [
            { day: "Tuesday", time: "07:00", engagementScore: 10, reasoning: "C-suite reads LinkedIn before first meeting" },
            { day: "Wednesday", time: "08:30", engagementScore: 9, reasoning: "Midweek thought leadership sweet spot" },
            { day: "Thursday", time: "11:00", engagementScore: 8, reasoning: "Pre-lunch professional content consumption" },
          ],
          tip: "B2B LinkedIn: lead with insights, not pitches. Tuesday 7-8 AM is the golden hour.",
        },
      },
      tiktok: {
        general: {
          times: [
            { day: "Tuesday", time: "19:00", engagementScore: 9, reasoning: "Evening entertainment browsing peak" },
            { day: "Thursday", time: "12:00", engagementScore: 8, reasoning: "Lunch break scroll time" },
            { day: "Friday", time: "17:00", engagementScore: 9, reasoning: "Weekend mode starts — high engagement" },
            { day: "Saturday", time: "20:00", engagementScore: 8, reasoning: "Saturday night entertainment browsing" },
          ],
          tip: "TikTok rewards consistency over timing. Post 3-5x/week and let the algorithm distribute.",
        },
      },
    };

    const audienceType = inputData.audienceType ?? "general";
    const timezone = inputData.timezone ?? "UTC";

    const platformData = scheduleData[inputData.platform] ?? scheduleData.twitter!;
    const audienceData = platformData[audienceType] ?? platformData.general!;

    return {
      platform: inputData.platform,
      audienceType,
      timezone,
      bestTimes: audienceData.times,
      generalTip: audienceData.tip,
    };
  },
});
