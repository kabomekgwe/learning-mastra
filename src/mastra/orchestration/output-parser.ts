// ============================================
// Chapter 87: Output Parsing & Recovery
// File: src/mastra/orchestration/output-parser.ts
// ============================================
//
// Handle malformed LLM responses gracefully. Parse, validate,
// and recover from common output issues.
//
// KEY CONCEPTS:
// 1. Flexible parsing — handle JSON in markdown code blocks, partial JSON
// 2. Recovery strategies — retry, regex extraction, default values
// 3. Validation pipeline — type check parsed output
// 4. Fallback chain — try multiple parsing strategies

import { z } from "zod";

export interface ParseResult<T> {
  success: boolean;
  data?: T;
  raw: string;
  strategy: string; // which parser succeeded
  error?: string;
}

export type ParsingStrategy =
  | "json_direct"
  | "json_in_markdown"
  | "json_in_text"
  | "regex_extract"
  | "default_values";

export class OutputParser {
  /** Try multiple strategies to parse raw text into structured data. */
  parse<T>(raw: string, schema?: z.ZodSchema<T>): ParseResult<T> {
    // Strategy 1: Direct JSON parse
    const direct = this.tryJsonDirect<T>(raw);
    if (direct && this.validateWithSchema(direct, schema)) {
      return { success: true, data: direct, raw, strategy: "json_direct" };
    }

    // Strategy 2: JSON in markdown code block
    const markdown = this.tryJsonInMarkdown<T>(raw);
    if (markdown && this.validateWithSchema(markdown, schema)) {
      return { success: true, data: markdown, raw, strategy: "json_in_markdown" };
    }

    // Strategy 3: JSON embedded in text
    const inText = this.tryJsonInText<T>(raw);
    if (inText && this.validateWithSchema(inText, schema)) {
      return { success: true, data: inText, raw, strategy: "json_in_text" };
    }

    // Strategy 4: Regex field extraction (returns Record<string, string>)
    const extracted = this.tryRegexExtract(raw);
    if (extracted && Object.keys(extracted).length > 0) {
      const data = extracted as unknown as T;
      if (!schema || this.validateWithSchema(data, schema)) {
        return { success: true, data, raw, strategy: "regex_extract" };
      }
    }

    return {
      success: false,
      raw,
      strategy: "none",
      error: "All parsing strategies failed",
    };
  }

  /** Extract named fields from natural language text. */
  extractFields(text: string, fields: string[]): Record<string, string> {
    const result: Record<string, string> = {};

    for (const field of fields) {
      const patterns = [
        new RegExp(`${escapeRegex(field)}\\s*:\\s*(.+)`, "i"),
        new RegExp(`${escapeRegex(field)}\\s*-\\s*(.+)`, "i"),
        new RegExp(`\\*\\*${escapeRegex(field)}\\*\\*[:\\s-]*(.+)`, "i"),
        new RegExp(`${escapeRegex(field)}\\s*=\\s*(.+)`, "i"),
      ];

      for (const pattern of patterns) {
        const match = text.match(pattern);
        if (match?.[1]) {
          result[field] = match[1].trim();
          break;
        }
      }
    }

    return result;
  }

  /** Call a function, parse output, retry on failure. */
  async withRetry<T>(
    fn: () => Promise<string>,
    schema: z.ZodSchema<T>,
    maxRetries = 2
  ): Promise<ParseResult<T>> {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      const raw = await fn();
      const result = this.parse<T>(raw, schema);
      if (result.success) return result;
    }

    return {
      success: false,
      raw: "",
      strategy: "none",
      error: `All ${maxRetries + 1} attempts failed`,
    };
  }

  // --- Private strategies ---

  private tryJsonDirect<T>(raw: string): T | null {
    try {
      return JSON.parse(raw.trim()) as T;
    } catch {
      return null;
    }
  }

  private tryJsonInMarkdown<T>(raw: string): T | null {
    const match = raw.match(/```(?:json)?\s*\n?([\s\S]*?)\n?```/);
    if (!match?.[1]) return null;
    try {
      return JSON.parse(match[1].trim()) as T;
    } catch {
      return null;
    }
  }

  private tryJsonInText<T>(raw: string): T | null {
    const objMatch = raw.match(/\{[\s\S]*\}/);
    if (objMatch) {
      try {
        return JSON.parse(objMatch[0]) as T;
      } catch {
        /* fall through */
      }
    }
    const arrMatch = raw.match(/\[[\s\S]*\]/);
    if (arrMatch) {
      try {
        return JSON.parse(arrMatch[0]) as T;
      } catch {
        /* fall through */
      }
    }
    return null;
  }

  private tryRegexExtract(raw: string): Record<string, string> | null {
    const result: Record<string, string> = {};
    const linePattern = /(?:\*\*)?([A-Za-z_]\w*)(?:\*\*)?[:\-=]\s*(.+)/g;
    let match: RegExpExecArray | null;
    while ((match = linePattern.exec(raw)) !== null) {
      result[match[1].toLowerCase()] = match[2].trim();
    }
    return Object.keys(result).length > 0 ? result : null;
  }

  private validateWithSchema<T>(data: T, schema?: z.ZodSchema<T>): boolean {
    if (!schema) return true;
    const result = schema.safeParse(data);
    return result.success;
  }
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
