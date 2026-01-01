import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('places an order and empties the cart', async ({ page }) => {
  await login(page);
  await page.goto('/#/product/p2');
  await page.click('#add-to-cart');
  await page.goto('/#/checkout');
  await page.fill('#full-name', 'Ada Lovelace');
  await page.fill('#address', '12 St James Square');
  await page.fill('#postcode', '10001');
  await page.click('form button');
  await page.waitForTimeout(500);
  await expect(page.locator('.status')).toHaveText('Order #1001 placed');
  await page.goto('/#/cart');
  await expect(page.locator('.empty')).toHaveText('Your cart is empty');
});
