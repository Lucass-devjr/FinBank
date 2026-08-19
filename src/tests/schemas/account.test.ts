import { describe, it, expect } from 'vitest';
import { createAccountSchema } from '@/schemas/account';

describe('createAccountSchema', () => {
  it('validates valid account data', () => {
    const result = createAccountSchema.safeParse({
      name: 'Nubank',
      type: 'CHECKING',
      balance: 1000,
    });
    expect(result.success).toBe(true);
  });

  it('applies defaults', () => {
    const result = createAccountSchema.parse({
      name: 'Test',
      type: 'SAVINGS',
    });
    expect(result.balance).toBe(0);
    expect(result.currency).toBe('BRL');
    expect(result.color).toBe('#3B82F6');
  });

  it('rejects invalid type', () => {
    const result = createAccountSchema.safeParse({
      name: 'Test',
      type: 'INVALID',
    });
    expect(result.success).toBe(false);
  });

  it('rejects empty name', () => {
    const result = createAccountSchema.safeParse({
      name: '',
      type: 'CHECKING',
    });
    expect(result.success).toBe(false);
  });
});
