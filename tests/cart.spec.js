// MIGRATE-20261204-0BE5: TC1, TC2, TC3
import { expect, test } from '@playwright/test';
import { signIn } from './support/sign-in.js';

/** Clicks "Add to cart" on the open product page and waits for the confirmation. */
async function addToCart(page) {
  await page.getByRole('button', { name: 'Add to cart', exact: true }).click();
  await expect(page.getByRole('status')).toHaveText('Added to cart');
}

test.describe('Cart', () => {
  test.beforeEach(async ({ page }) => {
    await signIn(page);
  });

  test('shows each line and the total', async ({ page }) => {
    await page.goto('/#/product/p1');
    await addToCart(page);
    await page.getByRole('button', { name: 'Add to cart', exact: true }).click();

    await page.goto('/#/cart');

    await expect(page.getByRole('table', { name: 'Cart', exact: true }).getByRole('row')).toHaveCount(1);
    await expect(page.locator('#total')).toHaveText('Total: $16.00');
  });

  test('changing a quantity updates the total', async ({ page }) => {
    await page.goto('/#/product/p1');
    await addToCart(page);
    await page.goto('/#/cart');

    const quantity = page.getByRole('spinbutton', { name: 'Quantity of Blue Mug', exact: true });
    await quantity.fill('3');
    await quantity.blur();

    await expect(page.locator('#total')).toHaveText('Total: $24.00');
  });

  test('removes a line', async ({ page }) => {
    await page.goto('/#/product/p2');
    await addToCart(page);
    await page.goto('/#/cart');

    await page.getByRole('button', { name: 'Remove Green Teapot', exact: true }).click();

    await expect(page.getByRole('main').getByText('Your cart is empty', { exact: true })).toBeVisible();
  });
});
