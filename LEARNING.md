# Chapter 18: Authentication with Better Auth

## What You'll Learn

Implement authentication (sign up, sign in, sessions) and organization-based authorization using Better Auth. Protect all routes with middleware.

---

## Core Concepts

### 1. Better Auth Setup

- Server: `betterAuth()` with PostgreSQL adapter and organization plugin
- Client: `createAuthClient()` for React components
- API: Catch-all route at `/api/auth/[...all]`
- Middleware: Redirects unauthenticated users to sign-in

### 2. Auth Flow

```
Sign Up → Create User + Session → Redirect to App
Sign In → Verify Credentials → Create Session → Redirect to App
Each Request → Middleware checks session → Allow or redirect
```

### 3. Organization Plugin

Better Auth's organization plugin adds:
- Create/join organizations
- Member roles (owner, admin, member)
- Invite members by email
- Switch between organizations

### 4. Protected Routes

```typescript
// middleware.ts
const sessionToken = request.cookies.get("better-auth.session_token");
if (!sessionToken) redirect("/auth/sign-in");
```

---

## Key Takeaways

1. **Better Auth = TypeScript-native auth** — no third-party service required
2. **Organization plugin = multi-tenancy** — built-in team management
3. **Middleware = route protection** — every request checked automatically
4. **Session cookies = stateful auth** — persists across page loads

---

## What's Next

**Chapter 19: Brand Management** — CRUD for brands, knowledge base upload, and voice profiles.
