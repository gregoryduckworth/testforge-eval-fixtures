/** The Main navigation shown while signed in: who is signed in, and signing out. */
export class NavBar {
  /** @param {import('@playwright/test').Page} page */
  constructor(page) {
    this.root = page.getByRole('navigation', { name: 'Main' });
    this.signedInAs = this.root.getByText(/^Signed in as /);
    this.signOutButton = this.root.getByRole('button', { name: 'Sign out', exact: true });
  }

  async signOut() {
    await this.signOutButton.click();
  }
}
