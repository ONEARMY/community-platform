export {};

declare global {
  namespace Cypress {
    interface Chainable {
      markAllNotificationsRead(): Chainable<void>;
      showAllNotifications(): Chainable<void>;
      expectNotificationInList(content: string): Chainable<void>;
      expectNoUnreadNotifications(): Chainable<void>;
      toggleNotification(name: string): Chainable<void>;
      expectNotificationOn(name: string): Chainable<void>;
      expectNotificationOff(name: string): Chainable<void>;
      chooseNewsFrequency(frequency: string): Chainable<void>;
      expectNewsFrequency(frequency: string): Chainable<void>;
    }
  }
}

const quiet = { log: false };

const NOTIFICATION_SWITCH = 'input[type=checkbox]';
const NEWS_FREQUENCY = 'input[type=radio]';

const notificationSwitch = (name: string) =>
  cy.contains('h4', name, quiet).closest(`:has(${NOTIFICATION_SWITCH})`, quiet).find(NOTIFICATION_SWITCH, quiet);

const newsFrequency = (frequency: string) =>
  cy.contains('label', new RegExp(`^${frequency}`), quiet).find(NEWS_FREQUENCY, quiet);

Cypress.Commands.add('markAllNotificationsRead', () => {
  Cypress.log({ displayName: 'markAllNotificationsRead', message: 'Mark all read' });

  cy.contains('[data-cy=NotificationListSupabase] button', 'Mark all read', quiet).click(quiet);
});

Cypress.Commands.add('showAllNotifications', () => {
  Cypress.log({ displayName: 'showAllNotifications', message: 'Show read notifications too' });

  cy.get('[data-testid=NotificationListSupabase-ShowAll]', quiet).click(quiet);
});

Cypress.Commands.add('expectNotificationInList', (content: string) => {
  Cypress.log({ displayName: 'expectNotificationInList', message: `Expect notification: ${content}` });

  cy.contains('[data-cy=NotificationListSupabase]', content, quiet).should('be.visible');
});

Cypress.Commands.add('expectNoUnreadNotifications', () => {
  Cypress.log({ displayName: 'expectNoUnreadNotifications', message: 'Expect everything to be read' });

  cy.contains('[data-cy=NotificationListSupabase]', "You're all caught up. No unread notifications.", quiet).should('be.visible');
  cy.contains('[data-cy=NotificationListSupabase] button', 'Mark all read', quiet).should('not.exist');
});

Cypress.Commands.add('toggleNotification', (name: string) => {
  Cypress.log({ displayName: 'toggleNotification', message: `Toggle ${name}` });

  notificationSwitch(name).click({ force: true, ...quiet });
});

Cypress.Commands.add('expectNotificationOn', (name: string) => {
  Cypress.log({ displayName: 'expectNotificationOn', message: `${name} is on` });

  notificationSwitch(name).should('be.checked');
});

Cypress.Commands.add('expectNotificationOff', (name: string) => {
  Cypress.log({ displayName: 'expectNotificationOff', message: `${name} is off` });

  notificationSwitch(name).should('not.be.checked');
});

Cypress.Commands.add('chooseNewsFrequency', (frequency: string) => {
  Cypress.log({ displayName: 'chooseNewsFrequency', message: `Choose ${frequency}` });

  newsFrequency(frequency).click({ force: true, ...quiet });
});

Cypress.Commands.add('expectNewsFrequency', (frequency: string) => {
  Cypress.log({ displayName: 'expectNewsFrequency', message: `News frequency is ${frequency}` });

  newsFrequency(frequency).should('be.checked');
});
