// SHOP-40: TC3
import { expect, test } from './fixtures.js';

test('adds a product to the cart', async ({ productPage }) => {
  await productPage.goto('p1');
  await expect(productPage.heading).toHaveText('Blue Mug');
  await productPage.addToCart();
  await expect(productPage.status).toHaveText('Added to cart');
});

test('shows Product not found for an unknown product id', async ({ productPage }) => {
  await productPage.goto('no-such-product');
  await expect(productPage.heading).toHaveText('Product not found');
  await expect(productPage.addToCartButton).toHaveCount(0);
});
