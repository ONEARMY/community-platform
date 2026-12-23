import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Admin - Activity - Messages]', () => {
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
  });
});
