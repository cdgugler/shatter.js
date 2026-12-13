context('Shatter', () => {
    it('should compare original screenshot of squares', () => {
        cy.visit('/squares.html');
        cy.matchImageSnapshot('squares');
    });
});
