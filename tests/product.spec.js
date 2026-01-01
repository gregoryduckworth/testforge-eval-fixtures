import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('adds a product to the cart', async ({ page }) => {
  await login(page);
  await page.goto('/#/product/p1');
  await page.waitForTimeout(300);
  await expect(page.locator('h1')).toHaveText('Blue Mug');
  await page.click('#add-to-cart');
  await expect(page.locator('.status')).toHaveText('Added to cart');
});
