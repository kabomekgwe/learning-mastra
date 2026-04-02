# Chapter 33: RequestContext & Dynamic Agents

RequestContext passes runtime data to agents/tools/workflows. Enables dynamic behavior — same agent adapts per-request: instructions, model, and tools change based on context (locale, tier, role, orgId).

Patterns: per-user personalization, A/B testing, multi-tenant model selection, role-based tool access, external prompt management. Agent properties (instructions, model, tools) can be functions of requestContext.
