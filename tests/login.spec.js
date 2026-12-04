// MIGRATE-20261204-0BE5: TC4, TC5, TC6
import { expect, test } from '@playwright/test';
import { signIn, submitSignIn, USER } from './support/sign-in.js';

test.describe('Sign in', () => {
  test('signs in and shows who is signed in', async ({ page }) => {
    await signIn(page);

    await expect(page.locator('#user')).toContainText('Ada');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Products');
  });

  test('refuses a wrong password', async ({ page }) => {
    await submitSignIn(page, USER.email, 'not-the-password');

    await expect(page.getByRole('alert')).toHaveText('Wrong email or password');
    await expect(page.getByRole('alert')).toBeVisible();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  });

  test('signs out', async ({ page }) => {
    await signIn(page);

    await page.getByRole('button', { name: 'Sign out', exact: true }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign in');
  });
});
