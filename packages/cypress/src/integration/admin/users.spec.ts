import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const supporter = MOCK_DATA.users.subscriber;
const proBadge = MOCK_DATA.badges.find((badge) => badge.name === 'pro');
const usersWithProfile = Object.values(MOCK_DATA.users).filter((user) => !user.withoutProfile);
const accounts = [...usersWithProfile, ...Object.values(MOCK_DATA.organisations)];

const expectProfileTypeCount = (name: string) => {
  const profileType = MOCK_DATA.profileTypes.find((type) => type.name === name);
  const count = accounts.filter((account) => account.profileType === name).length;

  cy.expectStat(profileType.display_name, count);
};

describe('[Admin - Users]', () => {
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

    cy.step('The Supporters card links to the full list');
    cy.contains('a', 'View all').click();
    cy.location('pathname').should('eq', '/admin/supporters');
    cy.contains('h1', 'Supporters');

    cy.step('Supporters are listed with their tier');
    cy.contains('tr', supporter.username).should('contain', proBadge.display_name);
  });

  it('[Admin reads a message a member sent]', () => {
    const sender = getTenantUser(MOCK_DATA.users.howto_creator);
    const receiver = MOCK_DATA.organisations.accepted;
    const message =
      'Hi! We run a small recycling workspace nearby. Could we visit next month to see how you sort and shred your plastic?';

    cy.step("A member sends a message through a profile's contact form");
    cy.signIn(sender.email, sender.password);
    cy.visit(`/u/${receiver.username}`);
    cy.sendMessage(message);
    cy.expectToast("Message sent. We've emailed it to them.");

    cy.step('The message shows in the admin messages list');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/messages');
    cy.contains('h1', 'Messages');
    cy.contains('tr', message)
      .should('contain', sender.displayName)
      .and('contain', receiver.displayName);

    cy.step('Selecting the message shows its full text');
    cy.selectMessage(message);
    cy.expectSelectedMessage(message);
  });
});
