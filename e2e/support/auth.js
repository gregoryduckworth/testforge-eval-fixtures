import { expect } from '@playwright/test';

// The shop's one user (see README.md); override with E2E_EMAIL / E2E_PASSWORD.
export const EMAIL = process.env.E2E_EMAIL ?? 'ada@example.com';
export const PASSWORD = process.env.E2E_PASSWORD ?? 'correct-horse';

/** Signs in as the shop's one user, and waits for the products page it lands on. */
export async function signIn(page) {
  await page.goto('/#/login');
  await page.getByLabel('Email', { exact: true }).fill(EMAIL);
  await page.getByLabel('Password', { exact: true }).fill(PASSWORD);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Products');
}
