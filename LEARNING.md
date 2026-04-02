# Chapter 26: Multi-Tenant Architecture — Organization Isolation

## What You'll Learn

Implement full multi-tenant data isolation at the database, RAG, and memory level.

---

## Core Concepts

### 1. Tenant Isolation Layers

| Layer | Isolation Method |
|-------|-----------------|
| Database | All queries filtered by `organizationId` |
| RAG/Vectors | Metadata filter `{ organizationId }` on every query |
| Memory | Resource IDs prefixed: `orgId:userId` |
| API | Middleware injects tenant context from session |

### 2. Scoped Resource IDs

```typescript
// Memory operations use org-prefixed resource IDs
const resourceId = scopedResourceId(orgId, userId);
// → "org_abc123:user_xyz789"
```

### 3. RAG Isolation

```typescript
// Vector queries include org filter
const filter = orgMetadataFilter(organizationId);
// → { organizationId: "org_abc123" }
```

### 4. Access Validation

```typescript
assertTenantAccess(brand.orgId, currentOrgId);
// Throws if brand belongs to different org
```

---

## Key Takeaways

1. **Every query must be org-scoped** — no data leaks between tenants
2. **Memory isolation via prefixed IDs** — same user, different orgs = different memory
3. **RAG isolation via metadata filters** — brand docs never leak cross-org
4. **Defense in depth** — isolate at DB, vector, memory, and API layers
