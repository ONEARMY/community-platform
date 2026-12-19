import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const { accepted } = MOCK_DATA.organisations;

describe('[Admin - Audience - Profiles]', () => {
  it('[Admin finds a profile and opens it]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/profiles');
    cy.contains('h1', 'Profiles');
    cy.contains('View only');

    cy.step('Searching by username finds the profile');
    cy.get('[aria-label="Search profiles"]').type(`${accepted.username}{enter}`);
    cy.contains('tr', accepted.displayName);
    cy.contains('tr', admin.email).should('not.exist');

    cy.step('The name opens the live profile');
    cy.contains('a', accepted.displayName).click();
    cy.location('pathname').should('eq', `/u/${accepted.username}`);
  });
});
