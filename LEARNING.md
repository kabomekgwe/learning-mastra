# Chapter 10: Evals — Measuring Agent Quality

## What You'll Learn

This chapter introduces **evaluation scorers** — automated tools for measuring agent output quality. Instead of manually reading every response, scorers rate content quantitatively.

---

## Core Concepts

### 1. Why Evals?

LLM outputs are non-deterministic. The same prompt can produce different quality results. Evals help you:
- Detect quality regressions when you change prompts or models
- Compare model performance (Ollama vs OpenAI, etc.)
- Set quality gates in CI/CD (fail if quality drops below threshold)
- Monitor production quality over time

### 2. Scorer Types

| Type | How It Works | Example |
|------|-------------|---------|
| **LLM-graded** | Uses another LLM to judge quality | Toxicity, tone, relevancy |
| **Rule-based** | Uses code to check criteria | Keyword coverage, length checks |
| **Statistical** | Computes metrics from data | BLEU score, cosine similarity |

### 3. Available Prebuilt Scorers

```typescript
import {
  createToxicityScorer,
  createToneScorer,
  createAnswerRelevancyScorer,
  createCompletenessScorer,
  createKeywordCoverageScorer,
  createBiasScorer,
  createHallucinationScorer,
  createFaithfulnessScorer,
} from "@mastra/evals/scorers/prebuilt";
```

| Scorer | Measures | Scale |
|--------|----------|-------|
| Toxicity | Harmful/inappropriate content | 0 (safe) - 1 (toxic) |
| Tone | Match to target tone | 0-1 (1 = perfect match) |
| Relevancy | Whether answer addresses the question | 0-1 (1 = on-topic) |
| Completeness | Whether all aspects are covered | 0-1 (1 = complete) |
| Keyword Coverage | Presence of required keywords | 0-1 (1 = all present) |
| Bias | Presence of bias | 0-1 (1 = biased) |
| Hallucination | Factual errors | 0-1 (1 = hallucinating) |

### 4. Using Scorers

```typescript
const scorer = createToxicityScorer({
  model: "ollama-cloud/cogito-2.1:671b",
});

const result = await scorer.run({
  input: inputMessages,  // Structured agent input
  output: outputMessages, // Structured agent output
});
console.log(result.score); // 0.05 (low toxicity - good!)
```

### 5. Attaching Scorers to Agents (Production Pattern)

In production, scorers run automatically with sampling:

```typescript
const agent = new Agent({
  id: "my-agent",
  model: "ollama-cloud/cogito-2.1:671b",
  instructions: "...",
  scorers: {
    toxicity: toxicityScorer,
    relevancy: relevancyScorer,
  },
});
```

This automatically evaluates a sample of agent responses.

---

## Project Structure (Changes from Chapter 09)

```
src/
├── mastra/
│   └── evals/
│       └── content-scorers.ts      # ← NEW: toxicity, tone, relevancy, completeness scorers
├── scripts/
│   ├── seed-knowledge.ts           # Chapter 08
│   └── run-evals.ts                # ← NEW: evaluation suite runner
└── ...
```

---

## Key Takeaways

1. **Evals quantify quality** — replace subjective reviews with numbers
2. **LLM-as-judge works** — use one model to evaluate another
3. **Run evals in CI** — fail the pipeline if quality drops (Chapter 29)
4. **Sample in production** — don't eval every request, use sampling
5. **Multiple dimensions** — score toxicity, relevancy, tone, completeness independently

---

## Exercises

1. **Custom scorer**: Create a "hashtag count" scorer that checks if posts have 3-10 hashtags
2. **Threshold alerting**: Modify run-evals to fail if any scorer drops below 0.5
3. **Model comparison**: Run the same prompts through different models and compare scores
4. **Regression test**: Change an agent's instructions and see how scores change

---

## What's Next

**Chapter 11: MCP Servers — Exposing Your AI as a Service** — Build an MCP server that exposes your tools to external AI clients.
