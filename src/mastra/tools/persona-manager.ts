// ============================================
// Chapter 47: Persona Consistency - Anti-Drift
// File: src/mastra/tools/persona-manager.ts
// ============================================
//
// In-memory persona store for brand voice definitions.
// Each persona captures the voice, tone, vocabulary, and content
// pillars that define a brand's social media presence.
//
// KEY CONCEPTS:
// 1. BrandPersona interface — structured voice definition
// 2. Persona store — Map-based in-memory storage
// 3. buildPersonaPrompt — converts persona to system prompt text
// 4. DEFAULT_PERSONAS — pre-loaded reference personas

/**
 * Structured definition of a brand's social media voice.
 */
export interface BrandPersona {
  brandName: string;
  voiceTone: string;
  vocabulary: string[];
  forbidden: string[];
  samplePosts: string[];
  targetAudience: string;
  contentPillars: string[];
}

/** In-memory persona store keyed by brand ID. */
const personaStore = new Map<string, BrandPersona>();

/**
 * Pre-loaded default personas for demo and testing.
 */
export const DEFAULT_PERSONAS: Record<string, BrandPersona> = {
  fitlife: {
    brandName: "FitLife",
    voiceTone: "playful and energetic",
    vocabulary: [
      "crush it",
      "level up",
      "gains",
      "fuel",
      "beast mode",
      "grind",
      "sweat equity",
      "let's go",
    ],
    forbidden: [
      "lazy",
      "cheat day",
      "skinny",
      "diet culture",
      "no pain no gain",
      "bulk",
    ],
    samplePosts: [
      "Rise and CRUSH IT! Your morning workout sets the tone for everything. 5am club, where you at?",
      "Meal prep Sunday is self-care Sunday. Fuel your body right and watch the gains follow.",
    ],
    targetAudience: "fitness enthusiasts aged 20-35 who value consistency over perfection",
    contentPillars: [
      "morning routines",
      "meal prep",
      "workout motivation",
      "mental health",
      "community wins",
    ],
  },
  "mindful-tech": {
    brandName: "Mindful Tech",
    voiceTone: "calm, thoughtful, and reassuring",
    vocabulary: [
      "intentional",
      "balance",
      "digital wellness",
      "mindful",
      "space",
      "breathe",
      "presence",
      "simplify",
    ],
    forbidden: [
      "hustle",
      "grind",
      "hack",
      "disrupt",
      "move fast",
      "crush it",
      "FOMO",
    ],
    samplePosts: [
      "Your phone can be a tool for calm, not chaos. Today, try one intentional screen-free hour.",
      "Technology works best when it creates space for what matters. What will you make space for today?",
    ],
    targetAudience: "professionals aged 28-45 seeking a healthier relationship with technology",
    contentPillars: [
      "digital wellness",
      "screen-life balance",
      "mindful productivity",
      "tech minimalism",
      "focus rituals",
    ],
  },
};

// Seed the store with defaults
for (const [id, persona] of Object.entries(DEFAULT_PERSONAS)) {
  personaStore.set(id, persona);
}

/**
 * Load a persona by brand ID.
 */
export function loadPersona(brandId: string): BrandPersona | null {
  return personaStore.get(brandId) ?? null;
}

/**
 * Save or update a persona in the store.
 */
export function savePersona(brandId: string, persona: BrandPersona): void {
  personaStore.set(brandId, persona);
}

/**
 * Convert a BrandPersona into a system prompt injection string.
 * This text is prepended to the user's message so the agent
 * writes in the brand's voice.
 */
export function buildPersonaPrompt(persona: BrandPersona): string {
  return `[BRAND PERSONA — Follow strictly]
Brand: ${persona.brandName}
Voice & Tone: ${persona.voiceTone}
Target Audience: ${persona.targetAudience}

Preferred vocabulary: ${persona.vocabulary.join(", ")}
Forbidden words/phrases: ${persona.forbidden.join(", ")}

Content pillars: ${persona.contentPillars.join(", ")}

Reference posts (match this style):
${persona.samplePosts.map((p, i) => `  ${i + 1}. "${p}"`).join("\n")}

IMPORTANT: Every word, phrase, and tone choice MUST align with this persona. Use the preferred vocabulary naturally. Never use forbidden words.`;
}
