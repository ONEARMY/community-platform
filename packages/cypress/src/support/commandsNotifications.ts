export {};

declare global {
  namespace Cypress {
    interface Chainable {
      toggleNotification(name: string): Chainable<void>;
      expectNotificationOn(name: string): Chainable<void>;
      expectNotificationOff(name: string): Chainable<void>;
      chooseNewsFrequency(frequency: string): Chainable<void>;
      expectNewsFrequency(frequency: string): Chainable<void>;
      expectMessagesLink(text: string): Chainable<void>;
      updateNotificationPreferences(): Chainable<void>;
      unsubscribeFromAllEmails(): Chainable<void>;
      expectEmailPreferencesError(message: string): Chainable<void>;
    }
  }
}

const quiet = { log: false };

const NOTIFICATION_SWITCH = 'input[type=checkbox]';
const NEWS_FREQUENCY = 'input[type=radio]';
const MESSAGES_LINK = '[data-cy=messages-link]';
const UPDATE_BUTTON = '[data-cy=save-notifications-preferences]';
const UNSUBSCRIBE_BUTTON = '[data-cy=save-notifications-preferences-unsubscribe]';
const ERROR_ALERT = '[data-slot=alert]';

const notificationSwitch = (name: string) =>
  cy.contains('h4', name, quiet).closest(`:has(${NOTIFICATION_SWITCH})`, quiet).find(NOTIFICATION_SWITCH, quiet);

const newsFrequency = (frequency: string) => cy.contains('label', frequency, quiet).find(NEWS_FREQUENCY, quiet);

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

Cypress.Commands.add('expectMessagesLink', (text: string) => {
  Cypress.log({ displayName: 'expectMessagesLink', message: `Messages link says ${text}` });

  cy.contains(MESSAGES_LINK, text, quiet).should('be.visible');
});

Cypress.Commands.add('updateNotificationPreferences', () => {
  Cypress.log({ displayName: 'updateNotificationPreferences', message: 'Update preferences' });

  cy.get(UPDATE_BUTTON, quiet).click(quiet);
});

Cypress.Commands.add('unsubscribeFromAllEmails', () => {
  Cypress.log({ displayName: 'unsubscribeFromAllEmails', message: 'Unsubscribe from all emails' });

  cy.get(UNSUBSCRIBE_BUTTON, quiet).click(quiet);
});

Cypress.Commands.add('expectEmailPreferencesError', (message: string) => {
  Cypress.log({ displayName: 'expectEmailPreferencesError', message });

  cy.contains(ERROR_ALERT, message, quiet).should('be.visible');
  cy.get(UPDATE_BUTTON, quiet).should('not.exist');
});
