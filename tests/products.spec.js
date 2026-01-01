import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('lists every product', async ({ page }) => {
  await login(page);
  await expect(page.locator('.products li')).toHaveCount(6);
});

test('search narrows the list', async ({ page }) => {
  await login(page);
  await page.fill('#search', 'tea');
  await page.waitForTimeout(300);
  await expect(page.locator('.products li')).toHaveCount(2);
  await expect(page.locator('.products li').first()).toContainText('Green Teapot');
});
