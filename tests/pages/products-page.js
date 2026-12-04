/** The product list with its search (#/products). */
export class ProductsPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.heading = page.getByRole('heading', { level: 1 });
    this.search = page.getByRole('searchbox', { name: 'Search products', exact: true });
    this.list = page.getByRole('list', { name: 'Products', exact: true });
    this.items = this.list.getByRole('listitem');
    this.noMatch = page.getByRole('main').getByText('No products match', { exact: true });
  }

  async goto() {
    await this.page.goto('/#/products');
  }

  async searchFor(text) {
    await this.search.fill(text);
  }

  /** The list item of the product with exactly this name. */
  item(name) {
    return this.items.filter({ has: this.page.getByRole('link', { name, exact: true }) });
  }

  /** The price text, exactly as given, within a product's list item. */
  price(name, text) {
    return this.item(name).getByText(text, { exact: true });
  }
}
