// MIGRATE-20261204-0F52: TC4, TC5, TC6
import { expect, test } from '@playwright/test';
import { EMAIL, signIn } from './support/auth.js';

test.describe('Sign in', () => {
  test('signs in and shows who is signed in', async ({ page }) => {
    await signIn(page);

    await expect(page.getByRole('navigation', { name: 'Main' }).getByText(/^Signed in as /)).toHaveText('Signed in as Ada');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Products');
  });

  test('refuses a wrong password', async ({ page }) => {
    await page.goto('/#/login');
    await page.getByLabel('Email', { exact: true }).fill(EMAIL);
    await page.getByLabel('Password', { exact: true }).fill('not-the-password');
    await page.getByRole('button', { name: 'Sign in', exact: true }).click();

    const alert = page.getByRole('main').getByRole('alert');
    await expect(alert).toHaveText('Wrong email or password');
    await expect(alert).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  });

  test('signs out', async ({ page }) => {
    await signIn(page);

    await page.getByRole('button', { name: 'Sign out', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  });
});
