// Signs in as the shop's one user, and waits for the products page it lands on.
Cypress.Commands.add('login', () => {
  cy.visit('/#/login');
  cy.get('#email').type('ada@example.com');
  cy.get('#password').type('correct-horse');
  cy.get('form button').click();
  cy.contains('h1', 'Products');
});
