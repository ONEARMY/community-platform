import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const member = getTenantUser(MOCK_DATA.users.howto_creator);
const receiver = MOCK_DATA.organisations.accepted;

describe('[Admin - Activity - Overview]', () => {
  it('[Admin sees what happened in the last 7 days]', () => {
    const message = 'Hi! Could we visit your workspace next month?';

    cy.step('A member sends a message');
    cy.signIn(member.email, member.password);
    cy.visit(`/u/${receiver.username}`);
    cy.sendMessage(message);
    cy.expectToast("Message sent. We've emailed it to them.");

    cy.step('Activity opens on its overview');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin');
    cy.contains('nav a:visible', 'Activity').click();
    cy.location('pathname').should('eq', '/admin/activity');
    cy.contains('h1', 'Activity');

    cy.step('The message is counted, but its text is not shown');
    cy.expectIndexCard('Messages', '1 sent');
    cy.contains(message).should('not.exist');

    cy.step('The card opens the messages, which are still hidden');
    cy.openIndexCard('Messages');
    cy.location('pathname').should('eq', '/admin/messages');
    cy.contains('button', 'Show messages');
    cy.contains(message).should('not.exist');
  });
});
