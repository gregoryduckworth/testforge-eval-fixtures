// gregoryduckworth/testforge-eval-fixtures#213: TC3, TC4
import { describe, expect, it } from 'vitest';
import { deliveryCharge, deliverySummary } from '../src/delivery.js';

describe('delivery charges', () => {
  it('makes standard delivery free at exactly £20 with the summary line "Free delivery"', () => {
    const charge = deliveryCharge(2000, 'standard');

    expect(charge).toBe(0);
    expect(deliverySummary(charge)).toBe('Free delivery');
  });

  describe('charges express delivery at £7.99 whatever the order comes to', () => {
    it.each([500, 1999, 2000, 10000])('for an order of %i pence', (orderPence) => {
      expect(deliveryCharge(orderPence, 'express')).toBe(799);
    });
  });
});
