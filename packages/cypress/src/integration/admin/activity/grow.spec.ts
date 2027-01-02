import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const member = getTenantUser(MOCK_DATA.users.member_two);

describe('[Admin - Activity - Grow]', () => {
  it('[Admin sees who invites people to the community]', () => {
    cy.step('A member gets their code and copies their link on the grow page');
    cy.signIn(member.email, member.password);
    cy.intercept('POST', '/api/share').as('share');
    cy.visit('/grow');
    cy.contains('button', 'Copy link').click();
    cy.wait('@share');
    cy.contains('community.preciousplastic.com/?ref=')
      .invoke('text')
      .then((text) => text.match(/ref=([A-Z]+-[A-Z2-9]{4})/)[1])
      .as('code', { type: 'static' });
    cy.logout();

    cy.step('Someone becomes a supporter with their code');
    cy.task('recordReferral', member.username);

    cy.step('Admin sees the share in the stats');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/activity');
    cy.openIndexCard('Grow');
    cy.location('pathname').should('eq', '/admin/activity/grow');
    cy.contains('h1', 'Grow');
    cy.contains('li', 'Copied the link');

    cy.step('The member is listed with the same code, shares, visits and new supporter');
    cy.get<string>('@code').then((code) => {
      cy.contains('tr', code)
        .should('contain', member.displayName)
        .within(() => {
          cy.get('td').eq(2).should('have.text', '1');
          cy.get('td').eq(3).should('have.text', '0');
          cy.get('td').eq(4).should('have.text', '1');
        });
    });
  });
});
