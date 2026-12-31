import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const linkedSupporter = getTenantUser(MOCK_DATA.users.linked_supporter);

describe('[Admin - Audience - Supporters]', () => {
  it('[Admin can see who supports the community]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/supporters');
    cy.contains('h1', 'Supporters');

    cy.step('Each supporter is listed with their email and tier');
    cy.contains('tr', linkedSupporter.username)
      .should('contain', linkedSupporter.email)
      .and('contain', 'PRO');

    cy.step('Their name opens the panel with the membership');
    cy.openUserPanel(linkedSupporter.username, linkedSupporter.displayName);
    cy.contains('[data-slot=sheet-content] section[aria-label=Membership]', 'No membership.');
  });
});
