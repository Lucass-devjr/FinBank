import { describe, it, expect } from 'vitest';
import { createCardSchema } from '@/schemas/card';

describe('createCardSchema', () => {
  it('validates valid card data', () => {
    const result = createCardSchema.safeParse({
      name: 'Nubank',
      lastDigits: '1234',
      brand: 'Visa',
      cardLimit: 5000,
      dueDay: 15,
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid last digits length', () => {
    const result = createCardSchema.safeParse({
      name: 'Nubank',
      lastDigits: '12',
      brand: 'Visa',
      cardLimit: 5000,
      dueDay: 15,
    });
    expect(result.success).toBe(false);
  });

  it('rejects due day > 31', () => {
    const result = createCardSchema.safeParse({
      name: 'Nubank',
      lastDigits: '1234',
      brand: 'Visa',
      cardLimit: 5000,
      dueDay: 32,
    });
    expect(result.success).toBe(false);
  });
});
