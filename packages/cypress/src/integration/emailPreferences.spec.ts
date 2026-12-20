import { generateNewUserDetails } from '../utils/TestUtils';

describe('[Email preferences]', () => {
  it('[Member manages their emails from the link in an email]', () => {
    const member = generateNewUserDetails();
    cy.signUpCompletedUser(member);
    cy.logout();
    cy.task('emailPreferencesCode', member.username).as('code');

    cy.step('A link with no code explains what to do');
    cy.visit('/email-preferences');
    cy.contains('This link is missing the code that tells us who you are.');
    cy.contains('Open the link in your email again. If the problem continues, contact us at');

    cy.step('A broken code explains what to do');
    cy.visit('/email-preferences?code=not-a-real-code');
    cy.contains("This link doesn't work. It may be broken or out of date.");
    cy.contains('Open the link in your email again. If the problem continues, contact us at');

    cy.step('New members get comment, reply and research emails, but no news');
    cy.get('@code').then((code) => cy.visit(`/email-preferences?code=${code}`));
    cy.expectNotificationOff('News updates');
    cy.expectNotificationOn('New comments');
    cy.expectNotificationOn('New replies');
    cy.expectNotificationOn('Research updates');
    cy.contains('[data-cy=messages-link]', 'Stop receiving messages');

    cy.step('Member turns off replies and asks for every news email');
    cy.toggleNotification('New replies');
    cy.toggleNotification('News updates');
    cy.expectNewsFrequency('Big updates');
    cy.chooseNewsFrequency('Keep me close');
    cy.contains('button', 'Update preferences').click();
    cy.expectToast("Preferences saved. We'll email you based on these.");
    cy.reload();
    cy.expectNotificationOff('New replies');
    cy.expectNotificationOn('New comments');
    cy.expectNewsFrequency('Keep me close');

    cy.step('Unsubscribing asks first and can be cancelled');
    cy.contains('button', 'Unsubscribe from all emails').click();
    cy.contains('Unsubscribe from all emails? This includes any new types we add later.');
    cy.contains('[data-slot=confirm-modal] button', 'Cancel').click();
    cy.reload();
    cy.expectNotificationOn('New comments');

    cy.step('Member unsubscribes and every email is turned off');
    cy.contains('button', 'Unsubscribe from all emails').click();
    cy.confirmDialog();
    cy.expectToast("Preferences saved. We'll email you based on these.");
    cy.reload();
    cy.expectNotificationOff('News updates');
    cy.expectNotificationOff('New comments');
    cy.expectNotificationOff('New replies');
    cy.expectNotificationOff('Research updates');

    cy.step('Member turns comments back on');
    cy.toggleNotification('New comments');
    cy.contains('button', 'Update preferences').click();
    cy.expectToast("Preferences saved. We'll email you based on these.");
    cy.reload();
    cy.expectNotificationOn('New comments');

    cy.step('Their settings show the same choices once they log in');
    cy.signIn(member.email, member.password);
    cy.visit('/settings/notifications');
    cy.expectNotificationOn('New comments');
    cy.expectNotificationOff('New replies');

    cy.step('The email link takes a logged-in member to their settings');
    cy.get('@code').then((code) => cy.visit(`/email-preferences?code=${code}`));
    cy.location('pathname').should('eq', '/settings/notifications');
  });
});
