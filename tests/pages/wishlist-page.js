/** The wishlist (#/wishlist). */
export class WishlistPage {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.page = page;
    this.main = page.getByRole('main');
    this.list = page.getByRole('list', { name: 'Wishlist', exact: true });
    this.items = this.list.getByRole('listitem');
    this.empty = this.main.getByText('Your wishlist is empty', { exact: true });
  }

  async goto() {
    await this.page.goto('/#/wishlist');
  }

  /**
   * The wishlist's remove button for a product, named after it. The product's name is a bare
   * text node beside this button in its list item, so the button is the one element that names it.
   */
  removeButton(name) {
    return this.list.getByRole('button', { name: `Remove ${name} from wishlist`, exact: true });
  }

  async remove(name) {
    await this.removeButton(name).click();
  }
}
