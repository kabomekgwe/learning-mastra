# Chapter 13: Guardrails — Making Agents Safe for Production

## What You'll Learn

This chapter adds **guardrails** — input/output processors that protect against prompt injection, PII leakage, and inappropriate content. Essential for any production AI system.

---

## Core Concepts

### 1. Defense in Depth

```
User Input → [Input Guardrails] → LLM → [Output Guardrails] → User
              ├─ Sanitize              ├─ Redact PII
              ├─ Detect injection      ├─ Scrub system prompt
              └─ Normalize unicode     └─ Moderate content
```

### 2. Input Guardrails

| Guardrail | Purpose | Strategy |
|-----------|---------|----------|
| Prompt Injection | Detect manipulation attempts | Block |
| Unicode Normalization | Prevent homoglyph attacks | Rewrite |
| HTML Stripping | Remove injection vectors | Rewrite |
| Input Sanitization | Clean up user input | Rewrite |

### 3. Output Guardrails

| Guardrail | Purpose | Strategy |
|-----------|---------|----------|
| PII Redaction | Remove emails, phones, SSNs, cards | Redact |
| System Prompt Scrubbing | Prevent instruction leakage | Block/Rewrite |
| Content Moderation | Flag inappropriate content | Warn/Block |

### 4. The Guarded Generation Flow

```typescript
// 1. Sanitize input
const sanitized = sanitizeInput(userInput);

// 2. Check for injection
const injection = detectPromptInjection(sanitized);
if (injection.detected) throw new Error("Blocked");

// 3. Generate
const response = await agent.generate(sanitized);

// 4. Redact PII
const safe = redactPII(response.text);

// 5. Moderate
const moderation = moderateContent(safe.text);
```

---

## Project Structure

```
src/mastra/guardrails/
├── input-processors.ts     # ← NEW: injection detection, sanitization
└── output-processors.ts    # ← NEW: PII redaction, prompt scrubbing, moderation
src/scripts/
└── test-guardrails.ts      # ← NEW: attack simulation tests
```

---

## Key Takeaways

1. **Always sanitize input** — never trust user input directly
2. **Always filter output** — agents can leak PII and system prompts
3. **Block prompt injection** — detect and reject manipulation attempts
4. **Redact PII** — protect user data from appearing in generated content
5. **This is the SaaS safety layer** — every request goes through guardrails

---

## What's Next

**Chapter 14: Provider Switching — From Ollama to OpenAI** — Build a model abstraction layer that switches between providers with failover.
