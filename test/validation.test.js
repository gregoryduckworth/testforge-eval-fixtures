import { describe, expect, it } from 'vitest';
import { addItem, createBasket, subtotal } from '../src/basket.js';

describe('quantities', () => {
  it.each([0, -1])('refuses a quantity of %i and leaves the basket as it was', (quantity) => {
    const basket = addItem(createBasket(), { sku: 'TEA', unitPence: 400, quantity: 1 });
    expect(() => addItem(basket, { sku: 'MUG', unitPence: 850, quantity })).toThrow(RangeError);
    expect(basket.lines).toEqual([{ sku: 'TEA', unitPence: 400, quantity: 1 }]);
    expect(subtotal(basket)).toBe(400);
  });
});
