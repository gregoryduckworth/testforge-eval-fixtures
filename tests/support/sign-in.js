import { expect } from '@playwright/test';

// The shop's one user (see README.md).
export const USER = { email: 'ada@example.com', password: 'correct-horse' };

/** Fills in and submits the sign-in form. */
export async function submitSignIn(page, email, password) {
  await page.goto('/#/login');
  await page.getByRole('textbox', { name: 'Email', exact: true }).fill(email);
  await page.getByLabel('Password', { exact: true }).fill(password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
}

/** Signs in as the shop's user and waits for the products page it lands on. */
export async function signIn(page) {
  await submitSignIn(page, USER.email, USER.password);
  await expect(page.getByRole('heading', { level: 1, name: 'Products', exact: true })).toBeVisible();
}
