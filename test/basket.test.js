// gregoryduckworth/testforge-eval-fixtures#212: TC1, TC2
import { describe, expect, it } from 'vitest';
import { addItem, createBasket, removeItem, subtotal } from '../src/basket.js';

describe('basket', () => {
  it('adds an item at its unit price times its quantity', () => {
    const basket = addItem(createBasket(), { sku: 'MUG', unitPence: 850, quantity: 2 });
    expect(subtotal(basket)).toBe(1700);
  });

  it('takes a removed item out of the subtotal', () => {
    const basket = createBasket();
    addItem(basket, { sku: 'MUG', unitPence: 850, quantity: 2 });
    addItem(basket, { sku: 'TEA', unitPence: 400, quantity: 1 });
    removeItem(basket, 'MUG');
    expect(subtotal(basket)).toBe(400);
  });
});
