import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('saves the offers setting', async ({ page }) => {
  await login(page);
  await page.goto('/#/settings');
  await page.check('#offers');
  await page.click('form button');
  await page.waitForTimeout(300);
  await expect(page.locator('.status')).toHaveText('Settings saved');
  await page.reload();
  await expect(page.locator('#offers')).toBeChecked();
});
