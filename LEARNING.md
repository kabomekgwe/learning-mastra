# Chapter 27: Role-Based Access Control

## What You'll Learn

Implement RBAC with 4 roles, granular permissions, API middleware, and role-gated UI.

---

## Roles

| Role | Capabilities |
|------|-------------|
| **Owner** | Everything + org management + delete org |
| **Admin** | Manage team + approve content + configure agents |
| **Editor** | Create + edit content + chat with agents + community replies |
| **Viewer** | Read-only access to content, analytics, community |

## Permissions

32 granular permissions across content, brands, analytics, community, org, and agent domains.

```typescript
hasPermission("editor", "content:create"); // true
hasPermission("viewer", "content:create"); // false
```

## API Middleware

```typescript
export const POST = withPermission("content:create", async (req, ctx) => {
  // Only users with content:create permission reach here
});
```

---

## Key Takeaways

1. Roles are hierarchical — each inherits from lower
2. Permissions are granular — 32 distinct actions
3. Middleware enforces at API level — no UI-only checks
4. Agent access is role-gated — viewers can't generate content
