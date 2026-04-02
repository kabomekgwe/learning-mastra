# Chapter 29: Deployment — Docker and CI/CD

## What You'll Learn

Containerize the app with Docker, set up production compose, and create a CI/CD pipeline.

---

## Components

| File | Purpose |
|------|---------|
| `Dockerfile` | Multi-stage build (deps → build → runtime) |
| `docker-compose.production.yml` | Full stack: app + PostgreSQL + pgvector |
| `.github/workflows/ci.yml` | CI pipeline: install, type-check, build |

## Docker Commands

```bash
docker-compose -f docker-compose.production.yml up -d  # Full stack
```

## CI Pipeline

```
Push → Install deps → Type check → Build
```

---

## Key Takeaways

1. Multi-stage Docker builds minimize image size
2. Non-root user in container for security
3. Health checks ensure DB is ready before app starts
4. CI catches errors before deploy
