// ============================================
// Chapter 69: Implicit Preference Learning
// File: src/mastra/orchestration/preference-learner.ts
// ============================================
//
// Agents observe user edits and rejections to learn latent
// preferences without explicit ratings. Revealed preference
// outperforms stated preference by 20-30%.
//
// KEY CONCEPTS:
// 1. Edit tracking — compare agent output vs user's edited version
// 2. Pattern extraction — identify consistent edit patterns
// 3. Preference rules — generalized style/tone preferences
// 4. Adaptive prompting — inject learned preferences into future calls

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface EditRecord {
  id: string;
  originalOutput: string;
  userEditedVersion: string;
  editType: "accepted" | "modified" | "rejected";
  timestamp: number;
}

export interface PreferenceSignal {
  dimension: string; // "tone", "length", "formality", "emoji_usage", "hashtag_style"
  direction: string; // "more_casual", "shorter", "fewer_emojis"
  strength: number; // 0-1 confidence
  evidenceCount: number;
}

export interface LearnedPreferences {
  signals: PreferenceSignal[];
  promptInjection: string; // formatted for system prompt injection
  lastUpdated: number;
}

const preferencesSchema = z.object({
  signals: z.array(
    z.object({
      dimension: z.string(),
      direction: z.string(),
      strength: z.number().min(0).max(1),
    }),
  ),
});

export class PreferenceLearner {
  private editHistory: EditRecord[] = [];
  private editCounter = 0;

  /** Record a user edit against agent output. */
  recordEdit(
    original: string,
    edited: string,
    type: "accepted" | "modified" | "rejected",
  ): EditRecord {
    const record: EditRecord = {
      id: `edit-${++this.editCounter}`,
      originalOutput: original,
      userEditedVersion: edited,
      editType: type,
      timestamp: Date.now(),
    };
    this.editHistory.push(record);
    return record;
  }

  /** Analyze edit history to extract preference signals. */
  async analyzeEdits(agent: Agent): Promise<LearnedPreferences> {
    const editSummary = this.editHistory
      .map(
        (e) =>
          `[${e.editType}]\nOriginal: ${e.originalOutput}\nUser version: ${e.userEditedVersion}`,
      )
      .join("\n\n---\n\n");

    const prompt =
      `Analyze these user edits to agent-generated social media content. ` +
      `Identify consistent preference patterns across ALL edits.\n\n` +
      `Look for patterns in: tone, length, formality, emoji usage, hashtag style, ` +
      `vocabulary, sentence structure, call-to-action style.\n\n` +
      `For each pattern, indicate the dimension, direction of preference, ` +
      `and confidence (0-1) based on consistency across edits.\n\n` +
      `Edit history:\n${editSummary}`;

    const result = await agent.generate(prompt, {
      structuredOutput: { schema: preferencesSchema },
    });

    const parsed = result.object as z.infer<typeof preferencesSchema>;

    const signals: PreferenceSignal[] = parsed.signals.map((s) => ({
      ...s,
      evidenceCount: this.editHistory.filter((e) => e.editType !== "accepted").length,
    }));

    return {
      signals,
      promptInjection: this.buildPreferencePrompt({ signals, promptInjection: "", lastUpdated: 0 }),
      lastUpdated: Date.now(),
    };
  }

  /** Format learned preferences as a system prompt injection. */
  buildPreferencePrompt(prefs: LearnedPreferences): string {
    if (prefs.signals.length === 0) return "";

    const lines = prefs.signals
      .filter((s) => s.strength >= 0.3)
      .sort((a, b) => b.strength - a.strength)
      .map((s) => `- ${s.dimension}: ${s.direction} (confidence: ${(s.strength * 100).toFixed(0)}%)`);

    return `Based on past edits, the user prefers:\n${lines.join("\n")}`;
  }

  /** Get the full edit history. */
  getEditHistory(): EditRecord[] {
    return [...this.editHistory];
  }
}
