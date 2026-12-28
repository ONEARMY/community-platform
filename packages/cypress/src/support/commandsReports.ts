export {};

declare global {
  namespace Cypress {
    interface Chainable {
      openReportForm(): Chainable<void>;
      addReportScreenshot(file: string): Chainable<void>;
      sendReportAsVisitor(): Chainable<void>;
      expectSelectedReport(text: string): Chainable<void>;
      expectReportScreenshot(): Chainable<void>;
    }
  }
}

const SELECTED_REPORT = '[aria-label="Selected report"]';

const REPORT_DIALOG = '[data-slot=dialog-content]';

const quiet = { log: false };

Cypress.Commands.add('openReportForm', () => {
  Cypress.log({ displayName: 'openReportForm', message: 'Choose "Report a problem"' });

  cy.contains('[data-cy=feedback] button', 'Report a problem', quiet).click(quiet);
  cy.contains(REPORT_DIALOG, 'Report a problem', quiet).should('be.visible');
});

Cypress.Commands.add('addReportScreenshot', (file: string) => {
  Cypress.log({ displayName: 'addReportScreenshot', message: `Add the screenshot ${file}` });

  cy.get('[data-testid=multiple-image-input]', quiet).selectFile(file, { force: true, ...quiet });
  cy.get('[data-testid=multiple-image-input-thumbnail]', quiet).should('have.length', 1);
});

Cypress.Commands.add('sendReportAsVisitor', () => {
  Cypress.log({ displayName: 'sendReportAsVisitor', message: 'Pass the human check and send' });

  cy.get(`${REPORT_DIALOG} input[name="cf-turnstile-response"]`, quiet).should('not.have.value', '');
  cy.contains('button', 'Send report', quiet).click(quiet);
});

Cypress.Commands.add('expectSelectedReport', (text: string) => {
  Cypress.log({ displayName: 'expectSelectedReport', message: `Expect the report to show: ${text}` });

  cy.get(SELECTED_REPORT, quiet).should('contain.text', text);
});

Cypress.Commands.add('expectReportScreenshot', () => {
  Cypress.log({ displayName: 'expectReportScreenshot', message: 'Expect the screenshot to load' });

  cy.get(`${SELECTED_REPORT} img`, quiet)
    .should('have.length', 1)
    .and(($image) => {
      expect(($image[0] as HTMLImageElement).naturalWidth).to.be.greaterThan(0);
    });
});
