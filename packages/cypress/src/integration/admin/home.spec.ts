import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const { accepted, toBeAccepted } = MOCK_DATA.organisations;
const organisationsToReview = Object.values(MOCK_DATA.organisations).filter(
  ({ moderation }) => moderation === 'awaiting-moderation',
);

describe('[Admin - Home]', () => {
  it('[Admin finds what is waiting for them]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin');
    cy.contains('h1', 'Welcome to admin');

    cy.step('Organisations waiting for a review are counted');
    cy.contains('p', 'organisations to review').should('contain', organisationsToReview.length);

    cy.step('Open reports are counted');
    cy.contains('p', 'open reports').should('contain', Object.keys(MOCK_DATA.reports).length);

    cy.step('The count of organisations opens the list of organisations waiting');
    cy.contains('a', 'Review organisations').click();
    cy.location('pathname').should('eq', '/admin/organisations');
    cy.contains('h1', 'Organisations');
    cy.expectTableRows(organisationsToReview.length);
    cy.contains('tr', toBeAccepted.displayName);
    cy.contains('tr', accepted.displayName).should('not.exist');

    cy.step('The menu leads back to the admin home page');
    cy.contains('nav a:visible', 'Home').click();
    cy.location('pathname').should('eq', '/admin');
    cy.contains('h1', 'Welcome to admin');

    cy.step('The black strip leads back to the site');
    cy.contains('a', 'Back to site').click();
    cy.get('[data-cy=admin-bar]').should('not.exist');
  });
});
