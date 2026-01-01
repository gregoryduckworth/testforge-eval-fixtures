import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('adds a product to the wishlist', async ({ page }) => {
  await login(page);
  await page.goto('/#/product/p3');
  await page.click('#add-to-wishlist');
  await page.waitForTimeout(300);
  await page.goto('/#/wishlist');
  await expect(page.locator('.wish')).toContainText('Oak Coaster Set');
});
