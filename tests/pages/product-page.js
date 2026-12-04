/** A single product's page (#/product/<id>). */
export class ProductPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.heading = page.getByRole('heading', { level: 1 });
    this.addToCartButton = page.getByRole('button', { name: 'Add to cart', exact: true });
    this.addToWishlistButton = page.getByRole('button', { name: 'Add to wishlist', exact: true });
    this.status = this.main.getByRole('status');
  }

  async goto(id) {
    await this.page.goto(`/#/product/${encodeURIComponent(id)}`);
  }

  async addToCart() {
    await this.addToCartButton.click();
  }

  async addToWishlist() {
    await this.addToWishlistButton.click();
  }

  /** The price text, exactly as given, on the page. */
  price(text) {
    return this.main.getByText(text, { exact: true });
  }
}
