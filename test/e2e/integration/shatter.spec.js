context('Shatter', () => {
    it('should compare original screenshot of squares', () => {
        cy.visit('/squares.html');
        cy.matchImageSnapshot('squares');
    });

    it('shatters the DOM example into Voronoi pieces', () => {
        cy.visit('/dom.html');
        cy.get('.js-result img').should('have.length', 10);
        cy.get('.js-result-assembled img').should('have.length', 10);

        cy.get('#pieces').type('5');
        cy.get('form').submit();
        cy.get('.js-result img').should('have.length', 5);
        cy.get('.js-result img').each(($img) => {
            expect($img[0].naturalWidth).to.be.greaterThan(0);
        });
    });
});
