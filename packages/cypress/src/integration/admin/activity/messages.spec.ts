import { MOCK_DATA } from '../../../data';
import { generateAlphaNumeric, getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Admin - Activity - Messages]', () => {
  it('[Admin reads a message a member sent]', () => {
    const sender = getTenantUser(MOCK_DATA.users.howto_creator);
    const receiver = getTenantUser(MOCK_DATA.organisations.accepted);
    const message = `Hi! We run a small recycling workspace nearby. Could we visit next month to see how you sort and shred your plastic? ${generateAlphaNumeric(8)}`;

    cy.step("A member sends a message through a profile's contact form");
    cy.signIn(sender.email, sender.password);
    cy.visit(`/u/${receiver.username}`);
    cy.sendMessage(message);
    cy.expectToast("Message sent. We've emailed it to them.");

    cy.step('The person they contacted gets the message by email');
    cy.expectEmail(receiver.email, `${sender.username} sent you a message via Test Site!`, message);

    cy.step('Messages stay hidden when the admin opens the page');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/messages');
    cy.contains('h1', 'Messages');
    cy.contains('These are private messages between members.');
    cy.contains(message).should('not.exist');

    cy.step('The message shows once the admin chooses to see messages');
    cy.contains('button', 'Show messages').click();
    cy.contains('tr', message)
      .should('contain', sender.displayName)
      .and('contain', receiver.displayName);

    cy.step('Selecting the message shows its full text');
    cy.selectMessage(message);
    cy.expectSelectedMessage(message);

    cy.step("The sender's activity counts the message without showing it");
    cy.openUserPanel(message, sender.displayName);
    cy.contains('[data-slot=sheet-content] [role=tab]', 'Activity').click();
    cy.contains('[data-slot=sheet-content] dl > div', 'Messages sent')
      .find('dd')
      .invoke('text')
      .then(Number)
      .should('be.greaterThan', 0);
    cy.contains('[data-slot=sheet-content]', message).should('not.exist');
  });
});
