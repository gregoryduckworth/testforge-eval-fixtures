import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('signs in and shows who is signed in', async ({ page }) => {
  await login(page);
  await expect(page.locator('.user')).toContainText('Ada');
  await expect(page.locator('h1')).toHaveText('Products');
});

test('signs out', async ({ page }) => {
  await login(page);
  await page.click('#sign-out');
  await page.waitForTimeout(300);
  await expect(page.locator('h1')).toHaveText('Sign in');
});
