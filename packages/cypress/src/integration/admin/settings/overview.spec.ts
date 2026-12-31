import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Admin - Settings - Overview]', () => {
  it("[Admin sees what's set and changes it]", () => {
    const title = 'Join PRO to read on';

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin');

    cy.step('Settings opens on its overview');
    cy.contains('nav a:visible', 'Settings').click();
    cy.location('pathname').should('eq', '/admin/settings');
    cy.contains('h1', 'Settings');

    cy.step('Nothing is set for the news CTA yet');
    cy.expectIndexCard('News CTA', 'Not set yet');

    cy.step('Admin sets it from its card');
    cy.openIndexCard('News CTA');
    cy.contains('h1', 'News CTA');
    cy.typeInField('Title', title);
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');

    cy.step('The overview shows that it is set');
    cy.contains('[aria-label=breadcrumb] a', 'Settings').click();
    cy.location('pathname').should('eq', '/admin/settings');
    cy.expectIndexCard('News CTA', 'Set');
    cy.contains('li', 'What non-members see on members-only news.').should('not.contain', 'Not set');
  });
});
