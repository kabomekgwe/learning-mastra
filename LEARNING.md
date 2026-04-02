# Chapter 28: Production Hardening

## What You'll Learn

Add production essentials: structured logging, rate limiting, health checks, and graceful degradation.

---

## Components

| Component | Purpose |
|-----------|---------|
| **Structured Logger** | JSON logs with context (org, user, agent, request) |
| **Rate Limiter** | Per-key request throttling (in-memory, Redis in production) |
| **Health Check** | `/api/health` reports status of all dependencies |
| **Error Handling** | Consistent error responses, never expose internals |

## Health Check Response

```json
{
  "status": "healthy",
  "checks": {
    "database": { "status": "ok", "latency": 2 },
    "llmProvider": { "status": "configured" },
    "embeddingProvider": { "status": "configured" }
  }
}
```

---

## Key Takeaways

1. Structured logging = searchable, parseable production logs
2. Rate limiting protects against abuse and cost overruns
3. Health checks enable monitoring and alerting
4. Never expose internal errors to users
