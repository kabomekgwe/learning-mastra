// ============================================
// Chapter 67: Context Engineering
// File: src/mastra/orchestration/context-engine.ts
// ============================================
//
// Manages the entire context window as a structured system.
// Decides what to write, select, compress, and isolate.
// Anthropic identifies this as "the critical discipline" for agents.
//
// KEY CONCEPTS:
// 1. Context budget — allocate tokens to different context sections
// 2. Priority layers — system > brand > task > history
// 3. Compression — summarize low-priority sections when budget tight
// 4. Isolation — prevent cross-contamination between context sections

export interface ContextSection {
  name: string;
  content: string;
  priority: number; // 1=highest
  maxTokens: number;
  compressible: boolean;
  compressed?: string;
}

export interface ContextBudget {
  totalTokens: number;
  sections: ContextSection[];
}

export interface BuiltContext {
  text: string;
  totalTokens: number;
  includedSections: string[];
  compressedSections: string[];
  droppedSections: string[];
}

export class ContextEngine {
  private sections: ContextSection[] = [];
  private totalBudget: number;

  constructor(totalBudget: number = 4000) {
    this.totalBudget = totalBudget;
  }

  /** Register a context section with its priority and token budget. */
  addSection(section: ContextSection): void {
    this.sections.push({ ...section });
  }

  /** Estimate token count using ~4 chars per token heuristic. */
  estimateTokens(text: string): number {
    return Math.ceil(text.length / 4);
  }

  /** Compress text by truncating at sentence boundaries. */
  compress(text: string, maxTokens: number): string {
    const maxChars = maxTokens * 4;
    if (text.length <= maxChars) return text;

    const truncated = text.slice(0, maxChars);
    const lastSentenceEnd = Math.max(
      truncated.lastIndexOf(". "),
      truncated.lastIndexOf("! "),
      truncated.lastIndexOf("? "),
    );

    const cutPoint = lastSentenceEnd > 0 ? lastSentenceEnd + 1 : maxChars;
    return truncated.slice(0, cutPoint) + "...";
  }

  /** Build the final context string within budget constraints. */
  build(): BuiltContext {
    const sorted = [...this.sections].sort((a, b) => a.priority - b.priority);

    let usedTokens = 0;
    const included: string[] = [];
    const compressed: string[] = [];
    const dropped: string[] = [];
    const parts: string[] = [];

    for (const section of sorted) {
      const contentTokens = this.estimateTokens(section.content);
      const sectionBudget = Math.min(section.maxTokens, contentTokens);
      const remaining = this.totalBudget - usedTokens;

      if (remaining <= 0) {
        dropped.push(section.name);
        continue;
      }

      if (sectionBudget <= remaining) {
        // Fits fully
        parts.push(`--- ${section.name.toUpperCase()} ---\n${section.content}`);
        usedTokens += sectionBudget;
        included.push(section.name);
      } else if (section.compressible) {
        // Compress to fit
        const compressedContent = this.compress(section.content, remaining);
        parts.push(`--- ${section.name.toUpperCase()} (compressed) ---\n${compressedContent}`);
        usedTokens += this.estimateTokens(compressedContent);
        compressed.push(section.name);
      } else {
        // Non-compressible and doesn't fit — drop
        dropped.push(section.name);
      }
    }

    const text = parts.join("\n\n");

    return {
      text,
      totalTokens: usedTokens,
      includedSections: included,
      compressedSections: compressed,
      droppedSections: dropped,
    };
  }
}
