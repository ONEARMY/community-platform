import { MOCK_DATA } from '../data';
import { generateNewUserDetails, getTenantUser } from '../utils/TestUtils';

const visitEmailPreferencesLink = (username: string) => {
  cy.task('emailPreferencesCode', username).then((code) => {
    cy.visit(`/email-preferences?code=${code}`);
  });
};

describe('[Email preferences]', () => {
  it('[Member changes what emails they get from a link in an email]', () => {
    const member = generateNewUserDetails();
    cy.signUpCompletedUser(member);
    cy.logout();
    visitEmailPreferencesLink(member.username);

    cy.step('New members get comment, reply and research emails, but no news');
    cy.expectNotificationOff('News updates');
    cy.expectNotificationOn('New comments');
    cy.expectNotificationOn('New replies');
    cy.expectNotificationOn('Research updates');
    cy.expectMessagesLink('Stop receiving messages');

    cy.step('Member turns off replies and asks for every news email');
    cy.toggleNotification('New replies');
    cy.toggleNotification('News updates');
    cy.expectNewsFrequency('Big updates');
    cy.chooseNewsFrequency('Keep me close');
    cy.updateNotificationPreferences();
    cy.expectToast("Preferences saved. We'll email you based on these.");

    cy.step('Their choices are kept');
    cy.reload();
    cy.expectNotificationOff('New replies');
    cy.expectNotificationOn('New comments');
    cy.expectNewsFrequency('Keep me close');

    cy.step('Their settings show the same choices once they log in');
    cy.signIn(member.email, member.password);
    cy.visit('/settings/notifications');
    cy.expectNotificationOff('New replies');
    cy.expectNotificationOn('New comments');
    cy.expectNewsFrequency('Keep me close');
  });

  it('[Member unsubscribes from all emails from a link in an email]', () => {
    const member = generateNewUserDetails();
    cy.signUpCompletedUser(member);
    cy.logout();
    visitEmailPreferencesLink(member.username);

    cy.step('Unsubscribing asks first and can be cancelled');
    cy.unsubscribeFromAllEmails();
    cy.cancelDialog();
    cy.reload();
    cy.expectNotificationOn('New comments');

    cy.step('Member unsubscribes and every email is turned off');
    cy.unsubscribeFromAllEmails();
    cy.confirmDialog();
    cy.expectToast("Preferences saved. We'll email you based on these.");
    cy.reload();
    cy.expectNotificationOff('News updates');
    cy.expectNotificationOff('New comments');
    cy.expectNotificationOff('New replies');
    cy.expectNotificationOff('Research updates');

    cy.step('Member turns comments back on');
    cy.toggleNotification('New comments');
    cy.updateNotificationPreferences();
    cy.expectToast("Preferences saved. We'll email you based on these.");
    cy.reload();
    cy.expectNotificationOn('New comments');
    cy.expectNotificationOff('New replies');
  });

  it('[Links that do not work say what to do]', () => {
    const member = getTenantUser(MOCK_DATA.users.subscriber);

    cy.step('A link with no code asks them to try another email');
    cy.visit('/email-preferences');
    cy.expectEmailPreferencesError(
      'Click a link in a notification email again. If that does not work, report the problem.',
    );

    cy.step('A broken code says the link does not work');
    cy.visit('/email-preferences?code=not-a-real-code');
    cy.expectEmailPreferencesError("This link doesn't work. It may be broken or out of date.");

    cy.step('A member who is logged in goes to their settings');
    cy.signIn(member.email, member.password);
    visitEmailPreferencesLink(member.username);
    cy.location('pathname').should('eq', '/settings/notifications');
  });
});
