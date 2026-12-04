// gregoryduckworth/testforge-eval-fixtures#213: TC3, TC4
import { describe, expect, it } from 'vitest';
import { deliveryCharge, deliverySummary } from '../src/delivery.js';

describe('delivery options', () => {
  it('makes standard delivery free from exactly £20 and shows Free delivery in the summary', () => {
    const charge = deliveryCharge(2000, 'standard');

    expect(charge).toBe(0);
    expect(deliverySummary(charge)).toBe('Free delivery');
  });

  // One row per order size: below, at and above the £20 free-delivery threshold.
  it.each([500, 1999, 2000, 10000])(
    'charges £7.99 for express delivery whatever the order comes to',
    (orderPence) => {
      expect(deliveryCharge(orderPence, 'express')).toBe(799);
    },
  );
});
