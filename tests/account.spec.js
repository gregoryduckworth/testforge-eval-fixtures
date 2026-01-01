import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('changes the display name', async ({ page }) => {
  await login(page);
  await page.goto('/#/account');
  await page.fill('#display-name', 'Grace');
  await page.click('form button');
  await page.waitForTimeout(300);
  await expect(page.locator('.status')).toHaveText('Saved');
  await expect(page.locator('.user')).toContainText('Grace');
});
