// ============================================
// Chapter 75: Synthetic Persona Simulation
// File: src/mastra/orchestration/persona-simulator.ts
// ============================================
//
// AI-driven personas representing audience segments. Run "virtual
// focus groups" against content before publishing to predict reactions.
//
// KEY CONCEPTS:
// 1. Persona definition — demographics, psychographics, behavior patterns
// 2. Reaction simulation — how each persona would respond to content
// 3. Aggregate scoring — overall content effectiveness prediction
// 4. Insight extraction — what resonates and what doesn't

import { Agent } from "@mastra/core/agent";
import { z } from "zod";

export interface AudiencePersona {
  id: string;
  name: string;
  age: string;
  interests: string[];
  values: string[];
  socialBehavior: string;
  tonePref: string;
}

export interface PersonaReaction {
  personaId: string;
  personaName: string;
  wouldEngage: boolean;
  engagementType: string;
  sentiment: string;
  reasoning: string;
  score: number;
}

export interface SimulationResult {
  content: string;
  reactions: PersonaReaction[];
  averageScore: number;
  engagementPrediction: number;
  topInsight: string;
  recommendation: string;
}

const reactionSchema = z.object({
  wouldEngage: z.boolean(),
  engagementType: z.string(),
  sentiment: z.string(),
  reasoning: z.string(),
  score: z.number(),
});

export const DEFAULT_PERSONAS: AudiencePersona[] = [
  {
    id: "gen-z-trendspotter",
    name: "Gen-Z Trendspotter",
    age: "18-24",
    interests: ["fashion", "tech", "memes", "short-form video"],
    values: ["authenticity", "inclusivity", "humor"],
    socialBehavior: "scrolls fast, engages rarely, shares memes",
    tonePref: "casual and fun",
  },
  {
    id: "millennial-professional",
    name: "Millennial Professional",
    age: "28-35",
    interests: ["career growth", "wellness", "productivity", "personal finance"],
    values: ["substance", "work-life balance", "self-improvement"],
    socialBehavior: "saves useful content, comments thoughtfully, rarely shares",
    tonePref: "informative and professional",
  },
  {
    id: "brand-loyalist",
    name: "Brand Loyalist",
    age: "30-45",
    interests: ["fitness", "community", "brand updates", "product reviews"],
    values: ["community", "trust", "consistency"],
    socialBehavior: "comments on everything, shares brand content, tags friends",
    tonePref: "warm and community-oriented",
  },
];

export class PersonaSimulator {
  private personas: AudiencePersona[] = [];

  constructor(private evaluatorAgent: Agent) {}

  addPersona(persona: AudiencePersona): void {
    this.personas.push(persona);
  }

  async simulate(content: string): Promise<SimulationResult> {
    const reactions = await this.collectReactions(content);
    const averageScore = reactions.reduce((s, r) => s + r.score, 0) / reactions.length;
    const engagementPrediction = reactions.filter((r) => r.wouldEngage).length / reactions.length;

    const { topInsight, recommendation } = this.synthesize(reactions, averageScore);

    return {
      content,
      reactions,
      averageScore: Math.round(averageScore * 10) / 10,
      engagementPrediction: Math.round(engagementPrediction * 100) / 100,
      topInsight,
      recommendation,
    };
  }

  private async collectReactions(content: string): Promise<PersonaReaction[]> {
    const results = await Promise.all(
      this.personas.map((persona) => this.simulatePersona(persona, content))
    );
    return results;
  }

  private async simulatePersona(
    persona: AudiencePersona,
    content: string
  ): Promise<PersonaReaction> {
    const prompt =
      `You are role-playing as a social media user with this profile:\n` +
      `- Name: ${persona.name}\n` +
      `- Age: ${persona.age}\n` +
      `- Interests: ${persona.interests.join(", ")}\n` +
      `- Values: ${persona.values.join(", ")}\n` +
      `- Social behavior: ${persona.socialBehavior}\n` +
      `- Tone preference: ${persona.tonePref}\n\n` +
      `React to this social media content as this persona would:\n"${content}"\n\n` +
      `Decide: would you engage? How? Rate 1-10 for appeal.`;

    const response = await this.evaluatorAgent.generate(prompt, {
      structuredOutput: { schema: reactionSchema },
    });

    const data = response.object as z.infer<typeof reactionSchema>;

    return {
      personaId: persona.id,
      personaName: persona.name,
      wouldEngage: data.wouldEngage,
      engagementType: data.engagementType,
      sentiment: data.sentiment,
      reasoning: data.reasoning,
      score: Math.max(1, Math.min(10, data.score)),
    };
  }

  private synthesize(
    reactions: PersonaReaction[],
    avgScore: number
  ): { topInsight: string; recommendation: string } {
    const positive = reactions.filter((r) => r.sentiment === "positive");
    const negative = reactions.filter((r) => r.sentiment === "negative");
    const engaging = reactions.filter((r) => r.wouldEngage);

    let topInsight: string;
    if (positive.length === reactions.length) {
      topInsight = "Universal appeal — all personas responded positively.";
    } else if (negative.length > positive.length) {
      topInsight = `Content misses the mark for ${negative.map((r) => r.personaName).join(", ")}.`;
    } else {
      topInsight = `Mixed reception — resonates with ${engaging.map((r) => r.personaName).join(", ")} but not others.`;
    }

    let recommendation: string;
    if (avgScore >= 7) {
      recommendation = "Strong content. Ready to publish.";
    } else if (avgScore >= 5) {
      recommendation = "Moderate appeal. Consider adjusting tone or adding a clearer hook.";
    } else {
      recommendation = "Weak performance predicted. Rework content before publishing.";
    }

    return { topInsight, recommendation };
  }
}
