import { describe, it, expect } from 'vitest';
import { createTransactionSchema } from '@/schemas/transaction';

describe('createTransactionSchema', () => {
  it('validates valid transaction data', () => {
    const result = createTransactionSchema.safeParse({
      description: 'Salario',
      amount: 5000,
      type: 'INCOME',
      category: 'Salario',
      date: '2024-01-15',
      accountId: '550e8400-e29b-41d4-a716-446655440000',
    });
    expect(result.success).toBe(true);
  });

  it('rejects negative amount', () => {
    const result = createTransactionSchema.safeParse({
      description: 'Test',
      amount: -100,
      type: 'EXPENSE',
      category: 'Test',
      date: '2024-01-15',
      accountId: '550e8400-e29b-41d4-a716-446655440000',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid UUID', () => {
    const result = createTransactionSchema.safeParse({
      description: 'Test',
      amount: 100,
      type: 'EXPENSE',
      category: 'Test',
      date: '2024-01-15',
      accountId: 'invalid-uuid',
    });
    expect(result.success).toBe(false);
  });

  it('rejects invalid type', () => {
    const result = createTransactionSchema.safeParse({
      description: 'Test',
      amount: 100,
      type: 'INVALID',
      category: 'Test',
      date: '2024-01-15',
      accountId: '550e8400-e29b-41d4-a716-446655440000',
    });
    expect(result.success).toBe(false);
  });
});
