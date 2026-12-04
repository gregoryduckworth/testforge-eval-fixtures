// gregoryduckworth/testforge-eval-fixtures#213: TC3, TC4, TC5
import { describe, expect, it } from 'vitest';
import { deliveryCharge, deliverySummary } from '../src/delivery.js';

describe('delivery charges', () => {
  it('makes standard delivery free for an order of exactly £20', () => {
    expect(deliveryCharge(2000, 'standard')).toBe(0);
  });

  it('shows "Free delivery" on the order summary for free standard delivery', () => {
    const charge = deliveryCharge(2000, 'standard');
    expect(deliverySummary(charge)).toBe('Free delivery');
  });

  describe('charges £7.99 for express delivery whatever the order comes to', () => {
    // Orders on both sides of the £20 free standard delivery threshold.
    it.each([500, 1999, 2000, 5000])('for an order of %i pence', (orderPence) => {
      expect(deliveryCharge(orderPence, 'express')).toBe(799);
    });
  });
});
