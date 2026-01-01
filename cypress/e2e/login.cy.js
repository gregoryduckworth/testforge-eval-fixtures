describe('Sign in', () => {
  it('signs in and shows who is signed in', () => {
    cy.login();
    cy.get('.user').should('contain', 'Ada');
    cy.get('h1').should('have.text', 'Products');
  });

  it('refuses a wrong password', () => {
    cy.visit('/#/login');
    cy.get('#email').type('ada@example.com');
    cy.get('#password').type('not-the-password');
    cy.get('form button').click();
    cy.contains('Wrong email or password').should('be.visible');
    cy.get('h1').should('have.text', 'Sign in');
  });

  it('signs out', () => {
    cy.login();
    cy.get('#sign-out').click();
    cy.get('h1').should('have.text', 'Sign in');
  });
});
