# Chapter 21: Content Scheduling and Calendar

## What You'll Learn

Build a content calendar UI with weekly view, status indicators, and the foundation for scheduling workflows.

---

## Core Concepts

### 1. Content Status Flow

```
draft → scheduled → published
          ↓
        failed
```

### 2. Calendar Architecture

- Weekly grid view with 7 columns
- Items grouped by date with platform badges
- Color-coded status: draft (amber), scheduled (blue), published (green)

### 3. Scheduling Workflow (Pattern)

```typescript
// Schedule content: set status to "scheduled" with target datetime
// Background process checks for due content and transitions to "published"
// Uses workflow suspend for time-based triggers
```

---

## Key Takeaways

1. **Visual scheduling** — drag-and-drop calendar for content planning
2. **Status tracking** — content flows through draft → scheduled → published
3. **Multi-platform view** — see all platforms in one calendar
4. **Agencies schedule weeks ahead** — this is a core SaaS feature

---

## What's Next

**Chapter 22: Engagement Analysis and Trend Monitoring** — Analytics agents and dashboard.
