// SHOP-40: TC9
import { expect, test } from './fixtures.js';

test('saves the offers setting', async ({ page, settingsPage }) => {
  await settingsPage.goto();
  await settingsPage.offers.check();
  await settingsPage.save();
  await expect(settingsPage.status).toHaveText('Settings saved');
  await page.reload();
  await expect(settingsPage.offers).toBeChecked();
});

test('shows product prices in euros once the currency is EUR', async ({ settingsPage, productsPage, productPage }) => {
  await productsPage.goto();
  await expect(productsPage.price('Blue Mug', '$8.00')).toBeVisible();

  await settingsPage.goto();
  await settingsPage.currency.selectOption('EUR');
  await settingsPage.save();
  await expect(settingsPage.status).toHaveText('Settings saved');

  await productsPage.goto();
  await expect(productsPage.price('Blue Mug', '€7.20')).toBeVisible();
  await expect(productsPage.price('Blue Mug', '$8.00')).toHaveCount(0);

  await productPage.goto('p1');
  await expect(productPage.heading).toHaveText('Blue Mug');
  await expect(productPage.price('€7.20')).toBeVisible();
});
