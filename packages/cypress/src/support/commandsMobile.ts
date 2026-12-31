export {};

declare global {
  namespace Cypress {
    interface Chainable {
      tapBottomNav(title: string): Chainable<void>;
      sortListOnPhone(option: string): Chainable<void>;
      searchListOnPhone(keyword: string): Chainable<void>;
    }
  }
}

const quiet = { log: false };

Cypress.Commands.add('tapBottomNav', (title: string) => {
  Cypress.log({ displayName: 'tapBottomNav', message: `Tap ${title}` });

  cy.contains('[data-cy=mobile-bottom-nav] [data-cy=page-link]', title, quiet).click(quiet);
});

Cypress.Commands.add('sortListOnPhone', (option: string) => {
  Cypress.log({ displayName: 'sortListOnPhone', message: `Sort by ${option}` });

  cy.get('[data-cy=mobile-sort]', quiet).click(quiet);
  cy.contains('[data-slot=dialog-content] li', option, quiet).children(quiet).click(quiet);
  cy.contains('[data-slot=dialog-content] button', 'Apply', quiet).click(quiet);
  cy.get('[data-slot=dialog-content]', quiet).should('not.exist');
});

Cypress.Commands.add('searchListOnPhone', (keyword: string) => {
  Cypress.log({ displayName: 'searchListOnPhone', message: `Search for ${keyword}` });

  cy.get('[data-cy=mobile-search]', quiet).click(quiet);
  cy.get('input[type=search]:visible', quiet).type(`${keyword}{enter}`, quiet);
});
