// ============================================
// Chapter 02: Streaming Responses and Conversation UX
// File: src/utils/stream-printer.ts
// ============================================
//
// Utility for consuming a Mastra agent's textStream and printing tokens
// to the terminal in real-time, creating a "typing" effect.
//
// KEY CONCEPTS:
// 1. textStream — An async iterable that yields text chunks as the LLM generates them
// 2. process.stdout.write() — Writes without adding a newline (unlike console.log)
// 3. Async iteration — We use `for await...of` to consume the stream
//
// Why stream instead of waiting for the full response?
// - Better UX: Users see progress immediately, reducing perceived latency
// - Lower time-to-first-token: Useful for long responses
// - Memory efficient: You process tokens as they arrive, not all at once

/**
 * Prints a textStream to stdout in real-time, token by token.
 *
 * @param textStream - An async iterable of text chunks from agent.stream()
 * @returns The complete accumulated text
 *
 * Usage:
 * ```typescript
 * const stream = await agent.stream("Hello");
 * const fullText = await printStream(stream.textStream);
 * ```
 */
export async function printStream(
  textStream: AsyncIterable<string>
): Promise<string> {
  let fullText = "";

  // `for await...of` is the standard way to consume async iterables in JS/TS.
  // Each iteration yields one text chunk (could be a word, part of a word,
  // or multiple words — the chunk size is determined by the LLM provider).
  for await (const chunk of textStream) {
    // Write the chunk immediately without a trailing newline.
    // This creates the "typing" effect where text appears progressively.
    process.stdout.write(chunk);

    // Accumulate the full text for later use (e.g., storing in conversation history).
    fullText += chunk;
  }

  // Add a newline after the stream completes so the next console.log
  // starts on a fresh line.
  process.stdout.write("\n");

  return fullText;
}
