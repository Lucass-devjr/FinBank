import { describe, it, expect } from 'vitest';
import { formatCurrency, formatDate, formatPercent, getInitials } from '@/utils/format';

describe('formatCurrency', () => {
  it('formats positive values correctly', () => {
    const result = formatCurrency(1500.5);
    expect(result).toContain('1.500,50');
  });

  it('formats zero', () => {
    const result = formatCurrency(0);
    expect(result).toContain('0,00');
  });

  it('formats negative values', () => {
    const result = formatCurrency(-250);
    expect(result).toContain('250,00');
  });
});

describe('formatDate', () => {
  it('formats date string', () => {
    const result = formatDate('2024-01-15T12:00:00');
    expect(result).toBe('15/01/2024');
  });

  it('formats Date object', () => {
    const result = formatDate(new Date(2024, 0, 15));
    expect(result).toBe('15/01/2024');
  });
});

describe('formatPercent', () => {
  it('calculates percentage correctly', () => {
    expect(formatPercent(50, 100)).toBe(50);
  });

  it('returns 0 when total is 0', () => {
    expect(formatPercent(50, 0)).toBe(0);
  });

  it('rounds to nearest integer', () => {
    expect(formatPercent(1, 3)).toBe(33);
  });
});

describe('getInitials', () => {
  it('returns first two initials', () => {
    expect(getInitials('John Doe')).toBe('JD');
  });

  it('handles single name', () => {
    expect(getInitials('John')).toBe('J');
  });

  it('handles three names', () => {
    expect(getInitials('John Michael Doe')).toBe('JM');
  });
});
