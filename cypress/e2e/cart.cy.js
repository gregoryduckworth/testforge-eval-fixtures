describe('Cart', () => {
  beforeEach(() => {
    cy.login();
  });

  it('shows each line and the total', () => {
    cy.visit('/#/product/p1');
    cy.get('#add-to-cart').click();
    cy.contains('Added to cart');
    cy.get('#add-to-cart').click();
    cy.visit('/#/cart');
    cy.get('.line').should('have.length', 1);
    cy.get('#total').should('have.text', 'Total: $16.00');
  });

  it('changing a quantity updates the total', () => {
    cy.visit('/#/product/p1');
    cy.get('#add-to-cart').click();
    cy.contains('Added to cart');
    cy.visit('/#/cart');
    cy.get('#qty-p1').clear().type('3').blur();
    cy.get('#total').should('have.text', 'Total: $24.00');
  });

  it('removes a line', () => {
    cy.visit('/#/product/p2');
    cy.get('#add-to-cart').click();
    cy.contains('Added to cart');
    cy.visit('/#/cart');
    cy.contains('button', 'Remove Green Teapot').click();
    cy.get('.empty').should('have.text', 'Your cart is empty');
  });
});
