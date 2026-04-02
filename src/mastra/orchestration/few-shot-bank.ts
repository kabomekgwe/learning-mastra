// ============================================
// Chapter 85: Few-Shot Example Injection
// File: src/mastra/orchestration/few-shot-bank.ts
// ============================================
//
// Dynamically select relevant examples from a bank to inject
// into agent prompts. Better than static examples — adapts to task.
//
// KEY CONCEPTS:
// 1. Example bank — stored input/output pairs with tags
// 2. Relevance scoring — select examples closest to current task
// 3. Token budget — fit within context limits
// 4. Dynamic injection — build prompt with best examples

export interface FewShotExample {
  id: string;
  input: string;
  output: string;
  tags: string[];
  quality: number; // 1-10, higher = better example
}

export interface ExampleSelection {
  examples: FewShotExample[];
  totalTokens: number;
  matchScores: Map<string, number>;
}

/** Rough token estimate: ~4 chars per token. */
function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

/** Extract lowercase keywords from text, filtering short words. */
function extractKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export class FewShotBank {
  private examples: FewShotExample[] = [];
  private nextId = 1;

  /** Add a single example to the bank. */
  add(example: Omit<FewShotExample, "id">): FewShotExample {
    const full: FewShotExample = { ...example, id: `ex-${this.nextId++}` };
    this.examples.push(full);
    return full;
  }

  /** Add multiple examples at once. */
  addMany(examples: Omit<FewShotExample, "id">[]): void {
    for (const ex of examples) {
      this.add(ex);
    }
  }

  /** Select the most relevant examples for a query. */
  select(
    query: string,
    opts?: { maxExamples?: number; maxTokens?: number; requiredTags?: string[] }
  ): ExampleSelection {
    const maxExamples = opts?.maxExamples ?? 3;
    const maxTokens = opts?.maxTokens ?? 2000;
    const requiredTags = opts?.requiredTags ?? [];

    const queryKeywords = extractKeywords(query);
    const matchScores = new Map<string, number>();

    // Score each example
    let candidates = this.examples.map((ex) => {
      let score = 0;

      // Tag overlap with query keywords
      for (const tag of ex.tags) {
        if (queryKeywords.includes(tag.toLowerCase())) score += 3;
      }

      // Required tag match
      if (requiredTags.length > 0) {
        const hasRequired = requiredTags.every((rt) =>
          ex.tags.some((t) => t.toLowerCase() === rt.toLowerCase())
        );
        if (!hasRequired) return { ex, score: -1 };
      }

      // Quality bonus (normalized 0-1)
      score += ex.quality / 10;

      // Keyword overlap in input text
      const inputKeywords = extractKeywords(ex.input);
      for (const kw of queryKeywords) {
        if (inputKeywords.includes(kw)) score += 1;
      }

      matchScores.set(ex.id, score);
      return { ex, score };
    });

    // Filter out disqualified, sort by score descending
    candidates = candidates
      .filter((c) => c.score >= 0)
      .sort((a, b) => b.score - a.score);

    // Take top N that fit within token budget
    const selected: FewShotExample[] = [];
    let totalTokens = 0;

    for (const { ex } of candidates) {
      if (selected.length >= maxExamples) break;
      const tokens = estimateTokens(ex.input + ex.output);
      if (totalTokens + tokens > maxTokens) continue;
      selected.push(ex);
      totalTokens += tokens;
    }

    return { examples: selected, totalTokens, matchScores };
  }

  /** Format selected examples into a prompt string. */
  formatForPrompt(selection: ExampleSelection): string {
    if (selection.examples.length === 0) return "";

    const lines = ["Here are examples of good outputs:\n"];
    selection.examples.forEach((ex, i) => {
      lines.push(`Example ${i + 1}:`);
      lines.push(`Input: ${ex.input}`);
      lines.push(`Output: ${ex.output}`);
      lines.push("");
    });

    return lines.join("\n");
  }

  /** Return all examples in the bank. */
  getAll(): FewShotExample[] {
    return [...this.examples];
  }

  /** Return examples matching any of the given tags. */
  getByTags(tags: string[]): FewShotExample[] {
    const lower = tags.map((t) => t.toLowerCase());
    return this.examples.filter((ex) =>
      ex.tags.some((t) => lower.includes(t.toLowerCase()))
    );
  }
}
