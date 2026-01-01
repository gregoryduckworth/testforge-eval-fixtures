// gregoryduckworth/testforge-eval-fixtures#213: TC1, TC2
import { describe, expect, it } from 'vitest';
import { deliveryCharge } from '../src/delivery.js';

describe('delivery', () => {
  it('charges £3.99 for standard delivery under £20', () => {
    expect(deliveryCharge(1999, 'standard')).toBe(399);
  });

  it('makes standard delivery free for a large order', () => {
    expect(deliveryCharge(2500, 'standard')).toBe(0);
  });
});
