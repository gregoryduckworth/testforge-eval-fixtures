// SHOP-40: TC1
import { expect, SIGNED_OUT, test, USER } from './fixtures.js';

test.describe('signed out', () => {
  test.use({ storageState: SIGNED_OUT });

  test('signs in and shows who is signed in', async ({ loginPage, navBar, productsPage }) => {
    await loginPage.goto();
    await loginPage.signIn(USER);
    await expect(navBar.signedInAs).toHaveText('Signed in as Ada');
    await expect(productsPage.heading).toHaveText('Products');
  });

  test('refuses a wrong password and stays on the sign-in page', async ({ page, loginPage, navBar }) => {
    await loginPage.goto();
    await loginPage.signIn({ email: USER.email, password: 'wrong-password' });
    await expect(loginPage.error).toHaveText('Wrong email or password');
    await expect(loginPage.heading).toHaveText('Sign in');
    await expect(page).toHaveURL(/#\/login$/);
    await expect(navBar.root).toBeHidden();
  });
});

test('signs out', async ({ loginPage, navBar, productsPage }) => {
  await productsPage.goto();
  await navBar.signOut();
  await expect(loginPage.heading).toHaveText('Sign in');
});
