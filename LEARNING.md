# Chapter 17: Database Layer — PostgreSQL, Drizzle ORM, and Data Models

## What You'll Learn

Design and implement the SaaS data model with Drizzle ORM on PostgreSQL. Tables for organizations, users, brands, content, and schedules.

---

## Core Concepts

### 1. Data Model

```
organizations (multi-tenant boundary)
  └── users (with roles: owner/admin/editor/viewer)
  └── brands (client brands within org)
       └── content_items (generated content with status flow)
            └── content_schedules (publishing calendar)
```

### 2. Drizzle ORM

Type-safe SQL queries with TypeScript inference:

```typescript
import { db, schema } from "@/db";

// Insert
const [org] = await db.insert(schema.organizations)
  .values({ name: "FitPro", slug: "fitpro" })
  .returning();

// Query
const brands = await db.query.brands.findMany({
  where: eq(schema.brands.orgId, orgId),
});
```

### 3. Content Status Flow

```
draft → in_review → approved → scheduled → published
                  ↘ rejected
```

### 4. Setup Commands

```bash
docker-compose up -d                    # Start PostgreSQL
npx drizzle-kit generate               # Generate migrations
npx drizzle-kit migrate                # Apply migrations
npx tsx src/db/seed.ts                  # Seed sample data
```

---

## Key Takeaways

1. **Organizations = tenant boundary** — all data scoped by org
2. **Drizzle ORM = type-safe SQL** — compile-time query validation
3. **Content status flow** — draft → review → approved → scheduled → published
4. **pgvector coexists** — vector store and relational tables in same PostgreSQL

---

## What's Next

**Chapter 18: Authentication with Better Auth** — Add sign-in, org management, and route protection.
