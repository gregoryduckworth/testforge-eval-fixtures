import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('lists a placed order', async ({ page }) => {
  await login(page);
  await page.goto('/#/product/p6');
  await page.click('#add-to-cart');
  await page.goto('/#/checkout');
  await page.fill('#full-name', 'Ada Lovelace');
  await page.fill('#address', '12 St James Square');
  await page.fill('#postcode', '10001');
  await page.click('form button');
  await page.waitForTimeout(500);
  await page.goto('/#/orders');
  await expect(page.locator('.order')).toHaveCount(1);
  await expect(page.locator('.order')).toContainText('Order #1001');
  await expect(page.locator('.order-status')).toHaveText('Placed');
});
