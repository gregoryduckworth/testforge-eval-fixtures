import { expect } from '@playwright/test';

export const USER = { email: 'ada@example.com', password: 'correct-horse' };

/** Signs in as the shop's one user, and waits for the products page it lands on. */
export async function signIn(page) {
  await page.goto('/#/login');
  await page.getByLabel('Email').fill(USER.email);
  await page.getByLabel('Password').fill(USER.password);
  await page.getByRole('button', { name: 'Sign in', exact: true }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Products');
}
