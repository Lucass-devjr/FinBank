import { describe, it, expect } from 'vitest';
import { rateLimit } from '@/utils/rate-limit';

describe('rateLimit', () => {
  it('allows first request', () => {
    const result = rateLimit('test-user-1');
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(29);
  });

  it('tracks remaining requests', () => {
    const id = 'test-user-2';
    rateLimit(id);
    const second = rateLimit(id);
    expect(second.remaining).toBe(28);
  });

  it('blocks after exceeding limit', () => {
    const id = 'test-user-block';
    for (let i = 0; i < 30; i++) {
      rateLimit(id);
    }
    const result = rateLimit(id);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });
});
