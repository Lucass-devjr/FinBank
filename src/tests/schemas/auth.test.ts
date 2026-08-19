import { describe, it, expect } from 'vitest';
import { loginSchema, registerSchema } from '@/schemas/auth';

describe('loginSchema', () => {
  it('validates valid login data', () => {
    const result = loginSchema.safeParse({
      email: 'user@test.com',
      password: '123456',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid email', () => {
    const result = loginSchema.safeParse({
      email: 'invalid',
      password: '123456',
    });
    expect(result.success).toBe(false);
  });

  it('rejects short password', () => {
    const result = loginSchema.safeParse({
      email: 'user@test.com',
      password: '12345',
    });
    expect(result.success).toBe(false);
  });
});

describe('registerSchema', () => {
  it('validates valid registration data', () => {
    const result = registerSchema.safeParse({
      fullName: 'John Doe',
      email: 'john@test.com',
      password: '123456',
    });
    expect(result.success).toBe(true);
  });

  it('rejects short name', () => {
    const result = registerSchema.safeParse({
      fullName: 'J',
      email: 'john@test.com',
      password: '123456',
    });
    expect(result.success).toBe(false);
  });
});
