// SHOP-40: TC8
import { expect, test } from './fixtures.js';

test.beforeEach(async ({ productPage }) => {
  await productPage.goto('p3');
  await productPage.addToWishlist();
  await expect(productPage.status).toHaveText('Added to wishlist');
});

test('adds a product to the wishlist', async ({ wishlistPage }) => {
  await wishlistPage.goto();
  await expect(wishlistPage.items).toHaveCount(1);
  await expect(wishlistPage.removeButton('Oak Coaster Set')).toBeVisible();
});

test('removing the only wishlist product shows Your wishlist is empty', async ({ wishlistPage }) => {
  await wishlistPage.goto();
  await expect(wishlistPage.items).toHaveCount(1);
  await wishlistPage.remove('Oak Coaster Set');
  await expect(wishlistPage.empty).toBeVisible();
  await expect(wishlistPage.list).toHaveCount(0);
});
