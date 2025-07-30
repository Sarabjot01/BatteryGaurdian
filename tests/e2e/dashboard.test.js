describe('Dashboard', () => {
  it('displays battery stats', () => {
    cy.visit('/');
    cy.get('.battery-stats').should('be.visible');
    cy.get('.mode-toggle').click();
    cy.get('.mode-toggle').should('have.class', 'active');
  });
});