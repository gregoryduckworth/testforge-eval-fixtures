// SHOP-40: TC7
import { expect, test } from './fixtures.js';

test.beforeEach(async ({ accountPage }) => {
  await accountPage.goto();
});

test('changes the display name', async ({ accountPage, navBar }) => {
  await accountPage.saveDisplayName('Grace');
  await expect(accountPage.status).toHaveText('Saved');
  await expect(navBar.signedInAs).toHaveText('Signed in as Grace');
});

test('refuses a blank display name and keeps the previous name', async ({ page, accountPage, navBar }) => {
  await expect(accountPage.displayName).toHaveValue('Ada');
  await accountPage.saveDisplayName('   ');
  await expect(accountPage.error).toHaveText('Display name is required');
  await expect(accountPage.status).toHaveCount(0);
  await expect(navBar.signedInAs).toHaveText('Signed in as Ada');

  await page.reload();
  await expect(accountPage.displayName).toHaveValue('Ada');
});
