import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const member = getTenantUser(MOCK_DATA.users.member_one);

describe('[Admin - Activity - Shares]', () => {
  it('[Admin sees who invites people to the community]', () => {
    cy.step('A member copies their link on the grow page');
    cy.signIn(member.email, member.password);
    cy.intercept('POST', '/api/share').as('share');
    cy.visit('/grow');
    cy.contains('button', 'Copy link').click();
    cy.wait('@share');
    cy.logout();

    cy.step('Admin sees the share in the stats');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/shares');
    cy.contains('h1', 'Shares');
    cy.contains('li', 'Copied the link');

    cy.step('The member is listed with their shares and visits');
    cy.contains('tr', member.displayName).within(() => {
      cy.get('td').eq(1).should('have.text', '1');
      cy.get('td').eq(2).should('have.text', '0');
    });
  });
});
