export {};

type AdminAction = 'Edit' | 'Delete' | 'Disable' | 'Enable' | 'Moderate';

declare global {
  namespace Cypress {
    interface Chainable {
      adminAction(action: AdminAction, name: string): Chainable<void>;
      adminRowAction(action: AdminAction, rowText: string): Chainable<void>;
      expectRowActionsDisabled(rowText: string): Chainable<void>;
      expectModerationStatus(rowText: string, status: string): Chainable<void>;
      expectTableRows(count: number): Chainable<void>;
      expectDeleteBlocked(name: string, reason: string): Chainable<void>;
      confirmDialog(): Chainable<void>;
      closeDialog(): Chainable<void>;
      saveDialog(): Chainable<void>;
      expectFormError(error: string): Chainable<void>;
      expectFieldError(field: string): Chainable<void>;
      selectOption(label: string, option: string): Chainable<void>;
      selectDialogOption(label: string, option: string): Chainable<void>;
      typeInDialog(label: string, text: string): Chainable<void>;
      pressButton(name: string): Chainable<void>;
      toggleOption(group: string, option: string): Chainable<void>;
      expectOptionTicked(group: string, option: string, ticked: boolean): Chainable<void>;
      typeDate(label: string, date: string): Chainable<void>;
      clearDate(label: string): Chainable<void>;
      expectDate(label: string, date: string): Chainable<void>;
      expectExportCount(text: string): Chainable<void>;
      toggleCheckbox(label: string): Chainable<void>;
      expectCheckboxTicked(label: string, ticked: boolean): Chainable<void>;
      expectCheckboxHidden(label: string): Chainable<void>;
    }
  }
}

const quiet = { log: false };

const DIALOG = '[data-slot=dialog-content]';
const DIALOG_FOOTER_BUTTONS = `${DIALOG} [data-slot=dialog-footer] button`;
const DIALOG_SUBMIT_BUTTON = `${DIALOG} button[type=submit]`;
const DIALOG_LABELS = `${DIALOG} label`;
const DIALOG_FIELDS = `${DIALOG} :is(input, textarea, select)`;
const CONFIRM_MODAL_BUTTONS = '[data-slot=confirm-modal] button';
const SELECT_OPTIONS = '[data-slot=select-item]';
const TOAST_MESSAGE = '[data-cy=toast-message]';
const MODERATION_BADGE = '[data-slot=badge]';
const TABLE_ROWS = '[data-slot=table-body] [data-slot=table-row]';

const logStep = (displayName: string, message: string) => {
  Cypress.log({ displayName, message });
};

const hasLabel = (label: string) => (_: number, element: HTMLElement) =>
  element.getAttribute('aria-label') === label;

const hasText = (text: string) => (_: number, element: HTMLElement) =>
  element.innerText.trim() === text;

const isNotCancel = (_: number, element: HTMLElement) => element.innerText.trim() !== 'Cancel';

const isLabelledBy = (label: string) => (_: number, element: HTMLElement) =>
  element.getAttribute('aria-label') === label ||
  Array.from((element as HTMLInputElement).labels ?? []).some(
    (labelElement) => labelElement.innerText.trim() === label,
  );

const findByLabel = (label: string) => cy.get('[aria-label]', quiet).filter(hasLabel(label), quiet);

const findRowActions = (action: AdminAction, rowText: string) =>
  cy.contains('tr', rowText, quiet).find(`button[aria-label^="${action} "]`, quiet);

const clickOnly = (elements: Cypress.Chainable<JQuery<HTMLElement>>) => {
  elements.should('have.length', 1).click(quiet);
};

const findInputFor = (labels: Cypress.Chainable<JQuery<HTMLElement>>) =>
  labels.should('have.length', 1).then(($label) => {
    const label = $label.text().trim();
    const inputId = $label.attr('for');

    expect(inputId, `"for" attribute on label "${label}"`).to.be.a('string').and.not.be.empty;

    return cy.get(`#${CSS.escape(inputId as string)}`, quiet);
  });

const chooseOption = (labels: Cypress.Chainable<JQuery<HTMLElement>>, option: string) => {
  findInputFor(labels).click(quiet);
  clickOnly(cy.get(SELECT_OPTIONS, quiet).filter(hasText(option), quiet));
};

Cypress.Commands.add('adminAction', (action: AdminAction, name: string) => {
  logStep('adminAction', `Click "${action}" on: ${name}`);

  clickOnly(findByLabel(`${action} ${name}`));
});

Cypress.Commands.add('adminRowAction', (action: AdminAction, rowText: string) => {
  logStep('adminRowAction', `Click "${action}" on the row with: ${rowText}`);

  clickOnly(findRowActions(action, rowText));
});

Cypress.Commands.add('expectRowActionsDisabled', (rowText: string) => {
  logStep('expectRowActionsDisabled', `Expect no actions on the row with: ${rowText}`);

  cy.contains('tr', rowText, quiet).find('button', quiet).should('be.disabled');
});

Cypress.Commands.add('expectModerationStatus', (rowText: string, status: string) => {
  logStep('expectModerationStatus', `Expect "${status}" on the row with: ${rowText}`);

  cy.contains('tr', rowText, quiet).find(MODERATION_BADGE, quiet).should('have.text', status);
});

Cypress.Commands.add('expectTableRows', (count: number) => {
  logStep('expectTableRows', `Expect ${count} rows in the table`);

  cy.get(TABLE_ROWS, quiet).should('have.length', count);
});

Cypress.Commands.add('expectDeleteBlocked', (name: string, reason: string) => {
  logStep('expectDeleteBlocked', `Expect "${name}" can't be deleted: ${reason}`);

  findByLabel(`Delete ${name}`).should('not.exist');
  clickOnly(findByLabel(`Can't delete ${name}`));
  cy.expectToast(reason);
});

Cypress.Commands.add('confirmDialog', () => {
  logStep('confirmDialog', 'Confirm dialog');

  clickOnly(
    cy.get(`${DIALOG_FOOTER_BUTTONS}, ${CONFIRM_MODAL_BUTTONS}`, quiet).filter(isNotCancel, quiet),
  );
});

Cypress.Commands.add('closeDialog', () => {
  logStep('closeDialog', 'Close dialog');

  clickOnly(cy.contains(`${DIALOG} button`, 'Close', quiet));
  cy.get(DIALOG, quiet).should('not.exist');
});

Cypress.Commands.add('saveDialog', () => {
  logStep('saveDialog', 'Save dialog');

  clickOnly(cy.get(DIALOG_SUBMIT_BUTTON, quiet));
});

Cypress.Commands.add('expectFormError', (error: string) => {
  logStep('expectFormError', `Expect form error: ${error}`);

  cy.get(DIALOG, quiet).should('be.visible');
  cy.contains(`${DIALOG}, ${TOAST_MESSAGE}`, error, quiet).should('be.visible');
});

Cypress.Commands.add('expectFieldError', (field: string) => {
  logStep('expectFieldError', `Expect form error on field: ${field}`);

  cy.get(DIALOG, quiet).should('be.visible');
  findInputFor(cy.get(DIALOG_LABELS, quiet).filter(hasText(field), quiet)).should(($input) => {
    const isInvalid = $input.is(':invalid, [aria-invalid=true]');

    expect(isInvalid, `input for label "${field}" is invalid`).to.equal(true);
  });
});

Cypress.Commands.add('selectOption', (label: string, option: string) => {
  logStep('selectOption', `Choose "${option}" in: ${label}`);

  chooseOption(cy.get('label', quiet).not(DIALOG_LABELS).filter(hasText(label), quiet), option);
});

Cypress.Commands.add('selectDialogOption', (label: string, option: string) => {
  logStep('selectDialogOption', `Choose "${option}" in dialog: ${label}`);

  chooseOption(cy.get(DIALOG_LABELS, quiet).filter(hasText(label), quiet), option);
});

Cypress.Commands.add('typeInDialog', (label: string, text: string) => {
  logStep('typeInDialog', `Type in dialog field "${label}": ${text}`);

  cy.get(DIALOG_FIELDS, quiet)
    .filter(isLabelledBy(label), quiet)
    .should('have.length', 1)
    .clear(quiet)
    .type(text, quiet);
});

const findOption = (group: string, option: string) =>
  cy
    .get(`[role=group][aria-labelledby]`, quiet)
    .filter((_, element) => {
      const labelId = element.getAttribute('aria-labelledby') as string;
      return element.ownerDocument.getElementById(labelId)?.innerText.trim() === group;
    }, quiet)
    .find('label', quiet)
    .filter(hasText(option), quiet);

const findDateInput = (label: string) =>
  findInputFor(cy.get('label', quiet).filter(hasText(label), quiet));

Cypress.Commands.add('pressButton', (name: string) => {
  logStep('pressButton', `Press "${name}"`);

  clickOnly(
    cy
      .get('button', quiet)
      .filter(
        (_, element) =>
          (element.getAttribute('aria-label') ?? element.innerText.trim()) === name,
        quiet,
      ),
  );
});

Cypress.Commands.add('toggleOption', (group: string, option: string) => {
  logStep('toggleOption', `Tick or untick "${option}" in ${group}`);

  clickOnly(findOption(group, option));
});

Cypress.Commands.add('expectOptionTicked', (group: string, option: string, ticked: boolean) => {
  logStep('expectOptionTicked', `Expect "${option}" in ${group} ${ticked ? 'ticked' : 'unticked'}`);

  findOption(group, option)
    .find('[role=checkbox]', quiet)
    .should('have.attr', 'aria-checked', String(ticked));
});

Cypress.Commands.add('typeDate', (label: string, date: string) => {
  logStep('typeDate', `Set ${label} to ${date}`);

  findDateInput(label).type(date, quiet);
});

Cypress.Commands.add('clearDate', (label: string) => {
  logStep('clearDate', `Clear ${label}`);

  findDateInput(label).clear(quiet);
});

Cypress.Commands.add('expectDate', (label: string, date: string) => {
  logStep('expectDate', `Expect ${label} to show ${date}`);

  findDateInput(label).should('have.value', date);
});

Cypress.Commands.add('expectExportCount', (text: string) => {
  logStep('expectExportCount', `Expect "${text}"`);

  cy.contains('[data-cy=export-count]', text, quiet);
});

const findCheckboxLabel = (label: string) =>
  cy.get('label', quiet).filter(hasText(label), quiet);

Cypress.Commands.add('toggleCheckbox', (label: string) => {
  logStep('toggleCheckbox', `Tick or untick "${label}"`);

  clickOnly(findCheckboxLabel(label));
});

Cypress.Commands.add('expectCheckboxTicked', (label: string, ticked: boolean) => {
  logStep('expectCheckboxTicked', `Expect "${label}" ${ticked ? 'ticked' : 'unticked'}`);

  findInputFor(findCheckboxLabel(label)).should(ticked ? 'be.checked' : 'not.be.checked');
});

Cypress.Commands.add('expectCheckboxHidden', (label: string) => {
  logStep('expectCheckboxHidden', `Expect "${label}" hidden`);

  cy.get('label', quiet).filter(hasText(label), quiet).should('not.exist');
});
