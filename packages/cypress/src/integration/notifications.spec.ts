import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

const member = getTenantUser(MOCK_DATA.users.member_one);
const badgeHolder = getTenantUser(MOCK_DATA.users.subscriber);

describe('[Notifications]', () => {
  it('email preferences can be set', () => {
    cy.signIn(member.email, member.password);
    cy.visit('/settings');

    cy.step('All ticked be default');
    cy.get('[data-cy=tab-Notifications]').click();
    cy.get('[data-cy=SupabaseNotifications-field-comments]').invoke('prop', 'indeterminate', true);
    cy.get('[data-cy=SupabaseNotifications-field-comments]').click({ force: true });
    cy.get('[data-cy=SupabaseNotifications-field-replies]').invoke('prop', 'indeterminate', true);
    cy.get('[data-cy=SupabaseNotifications-field-replies]').click({ force: true });
    cy.get('[data-cy=SupabaseNotifications-field-research_updates]').invoke('prop', 'indeterminate', true);
    cy.get('[data-cy=SupabaseNotifications-field-research_updates]').click({ force: true });

    cy.get('[data-cy=save-notifications-preferences]').click();

    cy.contains('Preferences saved');
    cy.get('[data-cy=SupabaseNotifications-field-comments]').invoke('prop', 'indeterminate', false);
    cy.get('[data-cy=SupabaseNotifications-field-replies]').invoke('prop', 'indeterminate', false);
    cy.get('[data-cy=SupabaseNotifications-field-research_updates]').invoke('prop', 'indeterminate', false);

    cy.step('Changing messaging updates preferences form');
    cy.get('[data-cy=messages-link]').contains('Stop receiving messages').click();

    cy.get('[data-cy=isContactable-true]').click({ force: true });
    cy.saveSettingsForm();

    cy.get('[data-cy=tab-Notifications]').click();
    cy.get('[data-cy=messages-link]').contains('Start receiving messages');
  });

  it('a badge holder can change their news setting', () => {
    cy.signIn(badgeHolder.email, badgeHolder.password);
    cy.visit('/settings/notifications');

    cy.step('Badge holder who never chose is on big updates');
    cy.expectNotificationOn('News updates');
    cy.expectNewsFrequency('Big updates');

    cy.step('Badge holder asks for every news email');
    cy.chooseNewsFrequency('All updates');
    cy.get('[data-cy=save-notifications-preferences]').click();
    cy.expectToast("Preferences saved. We'll email you based on these.");

    cy.step('The setting is kept after a reload');
    cy.reload();
    cy.expectNotificationOn('News updates');
    cy.expectNewsFrequency('All updates');

    cy.step('Badge holder turns news emails off again');
    cy.toggleNotification('News updates');
    cy.get('[data-cy=save-notifications-preferences]').click();
    cy.expectToast("Preferences saved. We'll email you based on these.");
    cy.reload();
    cy.expectNotificationOff('News updates');
  });
});
