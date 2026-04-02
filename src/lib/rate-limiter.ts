// ============================================
// Chapter 28: Production Hardening
// File: src/lib/rate-limiter.ts
// ============================================
//
// Simple in-memory rate limiter for API endpoints.
// In production, use Redis for distributed rate limiting.

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

/**
 * Check rate limit for a given key.
 *
 * @param key — Unique identifier (e.g., userId, orgId, IP)
 * @param maxRequests — Maximum requests per window
 * @param windowMs — Time window in milliseconds
 * @returns Whether the request is allowed
 */
export function checkRateLimit(
  key: string,
  maxRequests: number = 60,
  windowMs: number = 60_000
): { allowed: boolean; remaining: number; resetAt: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1, resetAt: now + windowMs };
  }

  if (entry.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: entry.resetAt };
  }

  entry.count++;
  return { allowed: true, remaining: maxRequests - entry.count, resetAt: entry.resetAt };
}
