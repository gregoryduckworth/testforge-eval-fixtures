// MIGRATE-20261204-0F52: TC1, TC2, TC3
import { expect, test } from '@playwright/test';
import { signIn } from './support/auth.js';

/** The cart's total line; the assertions check its full text. */
const cartTotal = (page) => page.getByRole('main').getByText(/^Total: /);

test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
  });

  test('shows each line and the total', async ({ page }) => {
    await page.goto('/#/product/p1');
    const addToCart = page.getByRole('button', { name: 'Add to cart', exact: true });
    await addToCart.click();
    await expect(page.getByRole('main').getByRole('status')).toHaveText('Added to cart');
    await addToCart.click();

    await page.goto('/#/cart');

    await expect(page.getByRole('table', { name: 'Cart' }).getByRole('row')).toHaveCount(1);
    await expect(cartTotal(page)).toHaveText('Total: $16.00');
  });

  test('changing a quantity updates the total', async ({ page }) => {
    await page.goto('/#/product/p1');
    await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(page.getByRole('main').getByRole('status')).toHaveText('Added to cart');
    await page.goto('/#/cart');

    const quantity = page.getByRole('spinbutton', { name: 'Quantity of Blue Mug', exact: true });
    await quantity.fill('3');
    await quantity.blur();

    await expect(cartTotal(page)).toHaveText('Total: $24.00');
  });

  test('removes a line', async ({ page }) => {
    await page.goto('/#/product/p2');
    await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
    await expect(page.getByRole('main').getByRole('status')).toHaveText('Added to cart');
    await page.goto('/#/cart');

    await page.getByRole('button', { name: 'Remove Green Teapot', exact: true }).click();

    await expect(page.getByRole('main').getByText('Your cart is empty', { exact: true })).toBeVisible();
  });
});
