// SHOP-40: TC4
import { expect, test } from './fixtures.js';

test('shows each line and the total', async ({ productPage, cartPage }) => {
  await productPage.goto('p1');
  await productPage.addToCart();
  await expect(productPage.status).toHaveText('Added to cart');
  await productPage.addToCart();
  await cartPage.goto();
  await expect(cartPage.lines).toHaveCount(1);
  await expect(cartPage.quantity('Blue Mug')).toHaveValue('2');
  await expect(cartPage.total).toHaveText('Total: $16.00');
});

test('changing a quantity updates the total', async ({ productPage, cartPage }) => {
  await productPage.goto('p1');
  await productPage.addToCart();
  await expect(productPage.status).toHaveText('Added to cart');
  await cartPage.goto();
  await cartPage.setQuantity('Blue Mug', 3);
  await expect(cartPage.total).toHaveText('Total: $24.00');
});

test('removing the last cart line shows Your cart is empty', async ({ productPage, cartPage }) => {
  await productPage.goto('p1');
  await productPage.addToCart();
  await expect(productPage.status).toHaveText('Added to cart');
  await cartPage.goto();
  await expect(cartPage.lines).toHaveCount(1);
  await cartPage.remove('Blue Mug');
  await expect(cartPage.empty).toBeVisible();
  await expect(cartPage.table).toHaveCount(0);
});
