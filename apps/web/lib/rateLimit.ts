// Simple in-memory sliding-window rate limiter
// In production with multiple server instances, use Redis or similar.

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Periodic cleanup of stale entries (every 5 minutes)
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store) {
    if (now > entry.resetAt) store.delete(key);
  }
}, 5 * 60 * 1000);

/**
 * Check if a request is within the rate limit.
 * @param key      Unique identifier (e.g. userId or IP)
 * @param limit    Max requests allowed per window
 * @param windowMs Window duration in milliseconds
 * @returns        { success, remaining, retryAfterMs }
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number
): { success: boolean; remaining: number; retryAfterMs: number } {
  const now = Date.now();
  const entry = store.get(key);

  if (!entry || now > entry.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return { success: true, remaining: limit - 1, retryAfterMs: 0 };
  }

  if (entry.count >= limit) {
    return {
      success: false,
      remaining: 0,
      retryAfterMs: entry.resetAt - now,
    };
  }

  entry.count++;
  return { success: true, remaining: limit - entry.count, retryAfterMs: 0 };
}

/**
 * Pre-configured limiters for specific endpoints.
 */
export const AI_EXTRACT_LIMIT = { limit: 20, windowMs: 60_000 };   // 20 req/min
export const EXTENSION_CAPTURE_LIMIT = { limit: 30, windowMs: 60_000 }; // 30 req/min
export const ACCOUNT_DELETE_LIMIT = { limit: 3, windowMs: 3600_000 };   // 3 req/hour
