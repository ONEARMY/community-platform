import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Admin - Guides]', () => {
  it('[Admin reads a guide]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin');

    cy.step('The menu opens the list of guides');
    cy.get('[data-cy=header]').contains('a', 'Guides for Admins').click();
    cy.location('pathname').should('eq', '/admin/guides');
    cy.contains('h1', 'Guides for Admins');

    cy.step('A guide opens from the list');
    cy.get('main').contains('a', 'How to accept an organisation, or ask for changes.').click();
    cy.location('pathname').should('eq', '/admin/guides/reviewing-organisations');
    cy.contains('h1', 'Reviewing organisations');

    cy.step('The sidebar opens another guide');
    cy.get('[data-sidebar=menu]').contains('a', 'Who can do what').click();
    cy.location('pathname').should('eq', '/admin/guides/who-can-do-what');
    cy.contains('h1', 'Who can do what');
  });
});
