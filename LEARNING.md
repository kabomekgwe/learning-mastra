# Chapter 19: Brand Management — CRUD, Knowledge Base, Voice Profiles

## What You'll Learn

Build the brand management feature: list/create brands, API endpoints, and database-backed brand profiles that agents use for on-brand content.

---

## Core Concepts

### 1. Brand CRUD

- **List**: Server Component directly queries DB
- **Create**: POST /api/brands with org scoping
- **Detail**: Brand page with voice profile, knowledge base
- **API**: RESTful endpoints at /api/brands

### 2. Server Components + Database

```typescript
// No API call needed — query DB directly in Server Components
const brands = await db.select().from(schema.brands);
```

### 3. Brand-Scoped RAG

Each brand has its own knowledge base. RAG queries filter by `brandId` metadata to prevent knowledge leaking between brands.

### 4. Voice Profiles

Brand voice configuration stored in `voice_profile` JSONB column — tone, values, avoid-words, preferred hashtags. Agents load this dynamically.

---

## Key Takeaways

1. **Server Components query DB directly** — no API layer for read-only pages
2. **API routes for mutations** — POST/PUT/DELETE go through /api/brands
3. **Brand = content context** — every content request is scoped to a brand
4. **Knowledge isolation** — RAG metadata filtering prevents cross-brand leakage

---

## What's Next

**Chapter 20: The Content Creation Engine** — Full content creation page with platform selection, live progress, and inline editing.
