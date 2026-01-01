import { expect, test } from '@playwright/test';

async function login(page) {
  await page.goto('/#/login');
  await page.fill('#email', 'ada@example.com');
  await page.fill('#password', 'correct-horse');
  await page.click('form button');
  await page.waitForTimeout(500);
}

test('shows each line and the total', async ({ page }) => {
  await login(page);
  await page.goto('/#/product/p1');
  await page.click('#add-to-cart');
  await page.click('#add-to-cart');
  await page.goto('/#/cart');
  await page.waitForTimeout(300);
  await expect(page.locator('.line')).toHaveCount(1);
  await expect(page.locator('#total')).toHaveText('Total: $16.00');
});

test('changing a quantity updates the total', async ({ page }) => {
  await login(page);
  await page.goto('/#/product/p1');
  await page.click('#add-to-cart');
  await page.goto('/#/cart');
  await page.fill('#qty-p1', '3');
  await page.press('#qty-p1', 'Tab');
  await page.waitForTimeout(300);
  await expect(page.locator('#total')).toHaveText('Total: $24.00');
});
