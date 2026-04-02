# Chapter 14: Provider Switching — Model Configuration and Failover

## What You'll Learn

Build a model abstraction layer that selects providers via environment, supports model tiers for different tasks, and implements failover patterns.

---

## Core Concepts

### 1. Model Tiers

| Tier | Use Case | Default Model |
|------|----------|---------------|
| `quality` | Content generation, reviews | cogito-2.1:671b |
| `fast` | Classification, short tasks | gemma3 |
| `reasoning` | Analysis, planning | deepseek-v3 |
| `structured` | JSON output, extraction | mistral-large |

### 2. Environment-Based Configuration

```bash
MODEL_PROVIDER=ollama-cloud
MODEL_QUALITY=cogito-2.1:671b
MODEL_FAST=gemma3
```

### 3. Failover Pattern

```typescript
try {
  return await agent.generate(message);
} catch {
  return await agent.generate(message, { model: backupModel });
}
```

### 4. Cost Tracking

```typescript
const cost = estimateCost(inputTokens, outputTokens, modelName);
console.log(`Total: $${cost.totalCost.toFixed(6)}`);
```

---

## Key Takeaways

1. **Model tiers match tasks** — don't use expensive models for simple tasks
2. **Environment config** — switch providers without code changes
3. **Failover ensures uptime** — backup model prevents total failure
4. **Cost tracking is essential** — monitor spend per request

---

## What's Next

**Chapter 15: Advanced Workflows** — Loops, parallel execution, and nested workflows for multi-platform content factories.
