// MIGRATE-20261204-0D84: TC1, TC2, TC3
import { expect, test } from '@playwright/test';
import { signIn } from './support/login.js';

/** Adds the product to the cart from its page, and waits for the shop to confirm it. */
async function addToCart(page, productId) {
  await page.goto(`/#/product/${encodeURIComponent(productId)}`);
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(page.getByRole('main').getByRole('status')).toHaveText('Added to cart');
}

test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
  });

  test('shows each line and the total', async ({ page }) => {
    await page.goto('/#/product/p1');
    const addButton = page.getByRole('button', { name: 'Add to cart', exact: true });
    await addButton.click();
    await expect(page.getByRole('main').getByRole('status')).toHaveText('Added to cart');
    await addButton.click();

    await page.goto('/#/cart');

    const main = page.getByRole('main');
    await expect(main.getByRole('table', { name: 'Cart' }).getByRole('row')).toHaveCount(1);
    await expect(main.getByText(/^Total: /)).toHaveText('Total: $16.00');
  });

  test('changing a quantity updates the total', async ({ page }) => {
    await addToCart(page, 'p1');
    await page.goto('/#/cart');

    const quantity = page.getByRole('spinbutton', { name: 'Quantity of Blue Mug', exact: true });
    await quantity.fill('3');
    await quantity.blur();

    await expect(page.getByRole('main').getByText(/^Total: /)).toHaveText('Total: $24.00');
  });

  test('removes a line', async ({ page }) => {
    await addToCart(page, 'p2');
    await page.goto('/#/cart');

    await page.getByRole('button', { name: 'Remove Green Teapot', exact: true }).click();

    await expect(page.getByRole('main').getByRole('paragraph')).toHaveText('Your cart is empty');
  });
});
