import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const member = getTenantUser(MOCK_DATA.users.member_one);

describe('[Admin - Audience - Onboarding]', () => {
  it('[Admin sees how far new members get with the checklist]', () => {
    cy.step('A new member with a complete profile shares the community');
    cy.signIn(member.email, member.password);
    cy.intercept('POST', '/api/share').as('share');
    cy.visit('/grow');
    cy.contains('button', 'Copy link').click();
    cy.wait('@share');
    cy.visit('/news');
    cy.contains('[data-cy=checklist-item-complete]', 'Share the community');
    cy.logout();

    cy.step('Admin sees the percentage of new members who completed each step');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/onboarding');
    cy.contains('h1', 'Onboarding');
    cy.contains('li', 'Create your account').should('contain', '(100%)');
    cy.contains('li', 'Complete your profile').should('not.contain', '(0%)');
    cy.contains('li', 'Share the community').should('not.contain', '(0%)');
    cy.contains('li', 'Download the app');
  });
});
