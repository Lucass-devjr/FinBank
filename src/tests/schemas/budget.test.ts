import { describe, it, expect } from 'vitest';
import { createBudgetSchema } from '@/schemas/budget';

describe('createBudgetSchema', () => {
  it('validates valid budget data', () => {
    const result = createBudgetSchema.safeParse({
      category: 'Alimentacao',
      amount: 1500,
      month: 1,
      year: 2024,
    });
    expect(result.success).toBe(true);
  });

  it('rejects month > 12', () => {
    const result = createBudgetSchema.safeParse({
      category: 'Test',
      amount: 1000,
      month: 13,
      year: 2024,
    });
    expect(result.success).toBe(false);
  });

  it('rejects negative amount', () => {
    const result = createBudgetSchema.safeParse({
      category: 'Test',
      amount: -100,
      month: 1,
      year: 2024,
    });
    expect(result.success).toBe(false);
  });
});
