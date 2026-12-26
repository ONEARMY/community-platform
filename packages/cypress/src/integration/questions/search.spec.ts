describe('[Questions]', () => {
  beforeEach(() => {
    cy.visit('/questions');
  });

  describe('[By Everyone]', () => {
    it('Searches', () => {
      cy.step('Can search for items');
      cy.get('[data-cy=questions-search-box]').clear().type(`deal`);
      cy.url().should('include', 'q=deal');
      cy.url().should('include', 'sort=MostRelevant');
      cy.get('[data-cy=question-list-item]').its('length').should('be.eq', 1);
      cy.get('[data-cy=HightedText]').contains('deal');

      cy.step('Can clear search');
      cy.get('[data-cy=close]').click();
      cy.url().should('not.include', 'q=deal');
      cy.get('[data-cy=questions-search-box]').should('be.empty');
      cy.get('[data-cy=question-list-item]').its('length').should('be.above', 1);

      cy.step('should remove search filter after back navigation');
      cy.get('[data-cy=questions-search-box]').clear().type(`deal`);
      cy.url().should('include', 'q=deal');
      cy.get('[data-cy=question-list-item]').should('have.length', 1);
      cy.go('back');
      cy.url().should('not.include', 'q=deal');

      cy.step('On a phone, sorting is in a dialog');
      cy.viewport(375, 812);
      cy.visit('/questions');
      cy.contains('[data-cy=question-list-item]', 'Intro screenings question');
      cy.sortListOnPhone('Most Comments');
      cy.location('search').should('include', 'sort=Comments');
      cy.contains('[data-cy=question-list-item]', 'Intro screenings question').should('not.exist');
      cy.get('[data-cy=question-list-item]').should('have.length', 20);

      cy.step('On a phone, search opens from an icon');
      cy.searchListOnPhone('deal');
      cy.contains('1 item for "deal"');
      cy.get('[data-cy=question-list-item]').should('have.length', 1).and('contain', 'Intro screenings question');
    });

    it('Filters', () => {
      cy.step('Can select a category to limit items displayed');
      cy.get('[data-cy=CategoryHorizonalList]').within(() => {
        cy.contains('Machines').click();
      });
      cy.get('[data-cy=CategoryHorizonalList-Item-active]');
      cy.url().should('include', 'category=');

      cy.step('Can remove the category filter by selecting it again');
      cy.get('[data-cy=CategoryHorizonalList]').within(() => {
        cy.contains('Machines').click();
      });
      cy.url().should('not.include', 'category=');
    });

    it('Resets pagination when searching', () => {
      cy.visit('/questions?page=2');
      cy.url().should('include', 'sort=Newest');

      cy.step('Search while viewing a later page');
      cy.get('[data-cy=questions-search-box]').should('be.enabled').clear().type('deal');

      cy.step('Verify the search resets pagination');
      cy.url().should('include', 'q=deal');
      cy.url().should('not.include', 'page=');
      cy.get('[data-cy=question-list-item]').should('have.length', 1);

      cy.visit('/questions?page=2');
      cy.url().should('include', 'sort=Newest');

      cy.step('Filter while viewing a later page');
      cy.get('[data-cy=CategoryHorizonalList]').within(() => {
        cy.contains('Machines').click();
      });

      cy.step('Verify the category filter resets pagination');
      cy.url().should('include', 'category=');
      cy.url().should('not.include', 'page=');
      cy.get('[data-cy=CategoryHorizonalList-Item-active]').should('be.visible');
    });

    it('should show question list items after visit a question', () => {
      cy.get('[data-cy=question-list-item]:eq(0)').click();
      cy.get('[data-cy=question-title]').should('be.visible');
      cy.go('back');
      cy.get('[data-cy=question-list-item]').should('be.visible');
    });

    it('should load more questions', () => {
      // Initially on page 1 with 22 items
      cy.get('[data-cy=question-list-item]').should('have.length', 20);
      cy.url().should('not.include', 'page=');

      // Click next page
      cy.get('[data-cy=pagination-icon-paginationSingleRight]').click();

      // Now on page 2 with the remaining items
      cy.task<number>('countListedItems', 'questions').then((total) => {
        cy.get('[data-cy=question-list-item]').should('have.length', total - 20);
      });
      cy.url().should('include', 'page=2');
    });

    it('should show previous questions', () => {
      // First navigate to the next page
      cy.get('[data-cy=pagination-icon-paginationSingleRight]').click();
      cy.task<number>('countListedItems', 'questions').then((total) => {
        cy.get('[data-cy=question-list-item]').should('have.length', total - 20);
      });
      cy.url().should('include', 'page=2');

      // Then go back to previous page
      cy.get('[data-cy=pagination-icon-paginationSingleLeft]').click();
      cy.get('[data-cy=question-list-item]').should('have.length', 20);
      cy.url().should('include', 'page=1');
    });
  });
});
