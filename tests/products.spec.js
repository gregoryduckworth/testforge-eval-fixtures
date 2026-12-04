// SHOP-40: TC2
import { expect, test } from './fixtures.js';

test.beforeEach(async ({ productsPage }) => {
  await productsPage.goto();
});

test('lists every product', async ({ productsPage }) => {
  await expect(productsPage.items).toHaveCount(6);
});

test('search narrows the list', async ({ productsPage }) => {
  await productsPage.searchFor('tea');
  await expect(productsPage.items).toHaveCount(2);
  await expect(productsPage.items.first().getByRole('link')).toHaveText('Green Teapot');
});

test('shows No products match and lists no product for an unknown name', async ({ productsPage }) => {
  await productsPage.searchFor('zzz-no-such-product');
  await expect(productsPage.noMatch).toBeVisible();
  await expect(productsPage.items).toHaveCount(0);
});
