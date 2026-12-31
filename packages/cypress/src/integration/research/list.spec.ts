describe('[Research - List Articles]', () => {
  const researchPageUrl = '/research';

  beforeEach(() => {
    cy.visit(researchPageUrl);
  });

  it('[By Everyone - Lists all research articles]', () => {
    cy.step('Verify page loads with research articles');
    cy.get('[data-cy=ResearchList]').should('be.visible');
    cy.get('[data-cy=ResearchListItem]').should('have.length.greaterThan', 0);
  });

  it('[Search Functionality - Filters articles]', () => {
    const searchTerm = 'test';

    cy.step('Type a keyword into the search bar');
    cy.get('[data-cy=research-search-box]').clear().type(searchTerm);

    cy.step('Verify filtered results are displayed');
    cy.get('[data-cy=ResearchListItem]').should('have.length.at.least', 1);

    cy.step('On a phone, sorting is in a dialog');
    cy.viewport(375, 812);
    cy.visit(researchPageUrl);
    cy.get('[data-cy=ResearchListItem]').first().should('contain', 'A test research');
    cy.sortListOnPhone('Most Comments');
    cy.location('search').should('include', 'sort=MostComments');
    cy.get('[data-cy=ResearchListItem]').first().should('contain', 'Qwerty');

    cy.step('On a phone, search opens from an icon');
    cy.searchListOnPhone('melting');
    cy.contains('1 item for "melting"');
    cy.get('[data-cy=ResearchListItem]').should('have.length', 1).and('contain', 'Melting points of mixed plastic');
  });

  it('[Search Functionality - Partial word search]', () => {
    cy.step('Search with a partial word');
    cy.get('[data-cy=research-search-box]').clear().type('tes');

    cy.step('Verify partial match returns results');
    cy.get('[data-cy=ResearchListItem]').should('have.length.at.least', 1);
  });

  it('[Search Functionality - Sorts by Latest Updated]', () => {
    cy.visit(researchPageUrl + '?sort=LatestUpdated');
    cy.step('Verify sorted results are displayed');
    cy.get('[data-cy=ResearchListItem]').first().contains('A test research');
  });

  it('[Pagination - Navigates to next page]', () => {
    cy.step('Verify pagination is visible');
    cy.get('[data-cy=pagination]').should('be.visible');
    cy.get('[data-cy=pagination-icon-paginationSingleRight]').should('be.visible');

    cy.step('Click next page');
    cy.get('[data-cy=pagination-icon-paginationSingleRight]').click();

    cy.step('Verify page changed');
    cy.url().should('include', 'page=2');
    cy.get('[data-cy=ResearchListItem]').should('have.length.greaterThan', 0);
  });

  it('[Pagination - Resets when filtering or searching]', () => {
    cy.visit(`${researchPageUrl}?page=2`);
    cy.url().should('include', 'sort=LatestUpdated');

    cy.step('Select a category while viewing a later page');
    cy.get('[data-cy=CategoryHorizonalList]').within(() => {
      cy.contains('Machines').click();
    });

    cy.step('Verify the category filter resets pagination');
    cy.url().should('include', 'category=');
    cy.url().should('not.include', 'page=');
    cy.get('[data-cy=ResearchListItem]').should('have.length.greaterThan', 0);

    cy.visit(`${researchPageUrl}?page=2`);
    cy.url().should('include', 'sort=LatestUpdated');

    cy.step('Search while viewing a later page');
    cy.get('[data-cy=research-search-box]').should('be.enabled').clear().type('test');

    cy.step('Verify the search resets pagination');
    cy.url().should('include', 'q=test');
    cy.url().should('not.include', 'page=');
    cy.get('[data-cy=ResearchListItem]').should('have.length.greaterThan', 0);
  });
});
