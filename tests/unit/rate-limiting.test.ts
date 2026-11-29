import { describe, it, expect, beforeEach, vi } from 'vitest';
import { checkRateLimit } from '../../apps/web/lib/rateLimit';

describe('Rate Limiter Unit Tests', () => {
  it('allows requests within the limit', () => {
    const key = `test-user-${Date.now()}`;
    const res1 = checkRateLimit(key, 3, 1000);
    expect(res1.success).toBe(true);
    expect(res1.remaining).toBe(2);

    const res2 = checkRateLimit(key, 3, 1000);
    expect(res2.success).toBe(true);
    expect(res2.remaining).toBe(1);

    const res3 = checkRateLimit(key, 3, 1000);
    expect(res3.success).toBe(true);
    expect(res3.remaining).toBe(0);
  });

  it('blocks requests exceeding the limit with retryAfterMs', () => {
    const key = `test-block-${Date.now()}`;
    checkRateLimit(key, 2, 5000);
    checkRateLimit(key, 2, 5000);

    const blocked = checkRateLimit(key, 2, 5000);
    expect(blocked.success).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it('resets after the window expires', async () => {
    const key = `test-reset-${Date.now()}`;
    checkRateLimit(key, 1, 50); // 50ms window

    const blocked = checkRateLimit(key, 1, 50);
    expect(blocked.success).toBe(false);

    // Wait 60ms
    await new Promise((resolve) => setTimeout(resolve, 60));

    const afterReset = checkRateLimit(key, 1, 50);
    expect(afterReset.success).toBe(true);
    expect(afterReset.remaining).toBe(0);
  });
});
