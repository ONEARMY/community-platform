import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const supporter = MOCK_DATA.users.subscriber;
const proBadge = MOCK_DATA.badges.find((badge) => badge.name === 'pro');
const usersWithProfile = Object.values(MOCK_DATA.users).filter((user) => !user.withoutProfile);
const accounts = [...usersWithProfile, ...Object.values(MOCK_DATA.organisations)];

const expectProfileTypeCount = (name: string) => {
  const profileType = MOCK_DATA.profileTypes.find((type) => type.name === name);
  const count = accounts.filter((account) => account.profileType === name).length;

  cy.contains('li', profileType.display_name).should('contain', `${count} (`);
};

describe('[Admin - Audience - Overview]', () => {
  it('[Admin sees who is here and who backs us]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/users');
    cy.contains('h1', 'Overview');

    cy.step('Each profile type shows how many profiles have it');
    expectProfileTypeCount('member');
    expectProfileTypeCount('workspace');
    expectProfileTypeCount('machine-builder');
    expectProfileTypeCount('community-point');
    expectProfileTypeCount('collection-point');

    cy.step('The tier card links to the full list');
    cy.contains('a', 'View all').click();
    cy.location('pathname').should('eq', '/admin/supporters');
    cy.contains('h1', 'Supporters');

    cy.step('Supporters are listed with their tier');
    cy.contains('tr', supporter.username).should('contain', proBadge.display_name);
  });
});
