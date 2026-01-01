import { describe, expect, it } from 'vitest';
import { formatCents, lineTotal } from '../src/money.js';

describe('formatCents', () => {
  it('shows pounds and pence', () => {
    expect(formatCents(1250)).toBe('£12.50');
  });

  it('pads the pence', () => {
    expect(formatCents(905)).toBe('£9.05');
  });

  it('shows a refund with a minus sign', () => {
    expect(formatCents(-450)).toBe('-£4.50');
  });

  it('refuses a fraction of a penny', () => {
    expect(() => formatCents(1.5)).toThrow('whole number');
  });
});

describe('lineTotal', () => {
  it('multiplies the price by the quantity', () => {
    expect(lineTotal({ priceCents: 450, quantity: 3 })).toBe(1350);
  });

  it('takes the discount off, rounded to the penny', () => {
    expect(lineTotal({ priceCents: 999, quantity: 1 }, 15)).toBe(849);
  });
});
