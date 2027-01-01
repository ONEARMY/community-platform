export {};

type AcademyPageAction =
  | 'Add subpage'
  | 'Move up a level'
  | 'Move down a level'
  | 'Take out of the menu'
  | 'Add to the menu'
  | 'Delete page';

type AdminAction = 'Archive' | 'Edit' | 'Delete' | 'Disable' | 'Enable' | 'Moderate';

declare global {
  namespace Cypress {
    interface Chainable {
      adminAction(action: AdminAction, name: string): Chainable<void>;
      academyPageAction(name: string, action: AcademyPageAction): Chainable<void>;
      adminRowAction(action: AdminAction, rowText: string): Chainable<void>;
      openUserPanel(rowText: string, name: string): Chainable<void>;
      expectRowActionsDisabled(rowText: string): Chainable<void>;
      expectModerationStatus(rowText: string, status: string): Chainable<void>;
      expectStatusChange(rowText: string, from: string, to: string): Chainable<void>;
      expectTableRows(count: number): Chainable<void>;
      expectIndexCard(page: string, fact: string): Chainable<void>;
      openIndexCard(page: string): Chainable<void>;
      expectStat(label: string, value: number): Chainable<void>;
      expectSegment(name: string, count: number): Chainable<void>;
      selectSegment(name: string): Chainable<void>;
      expectSegmentStat(label: string, count: number): Chainable<void>;
      expectSegmentBar(label: string, count: number): Chainable<void>;
      expectSegmentRow(name: string, cells: string[]): Chainable<void>;
      selectMessage(message: string): Chainable<void>;
      expectSelectedMessage(message: string): Chainable<void>;
      expectDeleteBlocked(name: string, reason: string): Chainable<void>;
      confirmDialog(): Chainable<void>;
      closeDialog(): Chainable<void>;
      saveDialog(): Chainable<void>;
      openDialogTab(name: string): Chainable<void>;
      toggleDialogCheckbox(label: string): Chainable<void>;
      expectFormError(error: string): Chainable<void>;
      expectFieldError(field: string): Chainable<void>;
      selectOption(label: string, option: string): Chainable<void>;
      selectDialogOption(label: string, option: string): Chainable<void>;
      typeInDialog(label: string, text: string): Chainable<void>;
      typeInField(label: string, text: string): Chainable<void>;
      fieldValue(label: string): Chainable<string>;
      expectFieldValue(label: string, value: string): Chainable<void>;
      typeInRichText(text: string): Chainable<void>;
      expectRichText(text: string): Chainable<void>;
      saveForm(): Chainable<void>;
      uploadPickerImage(file: string): Chainable<void>;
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

const inDialog = (selector: string) =>
  `[data-slot=dialog-content] ${selector}, [data-slot=sheet-content] ${selector}`;

const DIALOG = '[data-slot=dialog-content], [data-slot=sheet-content]';
const DIALOG_FOOTER_BUTTONS = '[data-slot=dialog-content] [data-slot=dialog-footer] button';
const DIALOG_BUTTONS = inDialog('button');
const DIALOG_SUBMIT_BUTTON = inDialog('button[type=submit]');
const DIALOG_LABELS = inDialog('label');
const DIALOG_TABS = inDialog('[role=tab]');
const DIALOG_FIELDS = inDialog(':is(input, textarea, select)');
const DIALOG_FILE_INPUT = inDialog('input[type=file]');
const CONFIRM_MODAL_BUTTONS = '[data-slot=confirm-modal] button';
const SELECT_OPTIONS = '[data-slot=select-item]';
const MENU_ITEMS = '[data-slot=dropdown-menu-item]';
const TOAST_MESSAGE = '[data-cy=toast-message]';
const MODERATION_BADGE = '[data-slot=tooltip-trigger] [data-slot=badge]';
const TABLE_ROWS = '[data-slot=table-body] [data-slot=table-row]';
const PAGE_SUBMIT_BUTTON = 'form button[type=submit]';
const RICH_TEXT = '.ProseMirror';
const INDEX_CARDS = 'li:has([data-slot=card])';
const STAT_LABELS = '[data-slot=card-content] span';
const SEGMENT_TABS = '[role=tab]';
const SEGMENT_PANEL = '[role=tabpanel]';
const SELECTED_MESSAGE = '[aria-label="Selected message"]';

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

Cypress.Commands.add('academyPageAction', (name: string, action: AcademyPageAction) => {
  logStep(action, name);
  clickOnly(findByLabel(`Actions for ${name}`));
  clickOnly(cy.get(MENU_ITEMS, quiet).filter(hasText(action), quiet));
});

Cypress.Commands.add('adminRowAction', (action: AdminAction, rowText: string) => {
  logStep('adminRowAction', `Click "${action}" on the row with: ${rowText}`);

  clickOnly(findRowActions(action, rowText));
});

Cypress.Commands.add('openUserPanel', (rowText: string, name: string) => {
  logStep('openUserPanel', `Open ${name} from the row with: ${rowText}`);

  cy.contains('tr', rowText, quiet).contains('button[aria-haspopup=dialog]', name, quiet).click(quiet);
});

Cypress.Commands.add('expectRowActionsDisabled', (rowText: string) => {
  logStep('expectRowActionsDisabled', `Expect no actions on the row with: ${rowText}`);

  cy.contains('tr', rowText, quiet).find('button', quiet).should('be.disabled');
});

Cypress.Commands.add('expectModerationStatus', (rowText: string, status: string) => {
  logStep('expectModerationStatus', `Expect "${status}" on the row with: ${rowText}`);

  cy.contains('tr', rowText, quiet).find(MODERATION_BADGE, quiet).should('have.text', status);
});

Cypress.Commands.add('expectStatusChange', (rowText: string, from: string, to: string) => {
  logStep('expectStatusChange', `Expect "${from}" to "${to}" on the row with: ${rowText}`);

  cy.contains('tr', rowText, quiet)
    .contains('dt', 'Status', quiet)
    .next(quiet)
    .find(MODERATION_BADGE, quiet)
    .should(($badges) => {
      expect($badges.toArray().map((badge) => badge.textContent)).to.deep.equal([from, to]);
    });
});

Cypress.Commands.add('expectTableRows', (count: number) => {
  logStep('expectTableRows', `Expect ${count} rows in the table`);

  cy.get(TABLE_ROWS, quiet).should('have.length', count);
});

Cypress.Commands.add('expectIndexCard', (page: string, fact: string) => {
  logStep('expectIndexCard', `Expect the ${page} card to say "${fact}"`);

  cy.contains(INDEX_CARDS, page, quiet).should('contain', fact);
});

Cypress.Commands.add('openIndexCard', (page: string) => {
  logStep('openIndexCard', `Open the ${page} card`);

  cy.contains(`${INDEX_CARDS} a`, page, quiet).click(quiet);
});

Cypress.Commands.add('expectStat', (label: string, value: number) => {
  logStep('expectStat', `Expect ${label}: ${value}`);

  cy.get(STAT_LABELS, quiet)
    .filter(hasText(label), quiet)
    .should('have.length', 1)
    .prev(quiet)
    .should('have.text', String(value));
});

Cypress.Commands.add('expectSegment', (name: string, count: number) => {
  logStep('expectSegment', `Expect ${name}: ${count}`);

  cy.contains(SEGMENT_TABS, name, quiet).contains('span', new RegExp(`^${count}$`), quiet);
});

Cypress.Commands.add('selectSegment', (name: string) => {
  logStep('selectSegment', `Select the segment: ${name}`);

  cy.contains(SEGMENT_TABS, name, quiet).click(quiet);
});

Cypress.Commands.add('expectSegmentStat', (label: string, count: number) => {
  logStep('expectSegmentStat', `Expect ${label}: ${count}`);

  cy.get(`${SEGMENT_PANEL} span`, quiet)
    .filter(hasText(label), quiet)
    .should('have.length', 1)
    .prev(quiet)
    .should('have.text', String(count));
});

Cypress.Commands.add('expectSegmentBar', (label: string, count: number) => {
  logStep('expectSegmentBar', `Expect ${label}: ${count}`);

  cy.get(`${SEGMENT_PANEL} li span`, quiet)
    .filter(hasText(label), quiet)
    .should('have.length', 1)
    .next(quiet)
    .should('have.text', String(count));
});

Cypress.Commands.add('expectSegmentRow', (name: string, cells: string[]) => {
  logStep('expectSegmentRow', `Expect ${name}: ${cells.join(', ')}`);

  cy.contains(`${SEGMENT_PANEL} [data-slot=table-cell]`, name, quiet)
    .nextAll(quiet)
    .should(($cells) => {
      expect($cells.toArray().map((cell) => cell.innerText.trim())).to.deep.equal(cells);
    });
});

Cypress.Commands.add('selectMessage', (message: string) => {
  logStep('selectMessage', `Select the message: ${message}`);

  cy.contains(`${TABLE_ROWS} button`, message, quiet).click(quiet);
});

Cypress.Commands.add('expectSelectedMessage', (message: string) => {
  logStep('expectSelectedMessage', `Expect the selected message to read: ${message}`);

  cy.get(SELECTED_MESSAGE, quiet).should('contain.text', message);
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

  clickOnly(cy.contains(DIALOG_BUTTONS, 'Close', quiet));
  cy.get(DIALOG, quiet).should('not.exist');
});

Cypress.Commands.add('saveDialog', () => {
  logStep('saveDialog', 'Save dialog');

  clickOnly(cy.get(DIALOG_SUBMIT_BUTTON, quiet));
});

Cypress.Commands.add('openDialogTab', (name: string) => {
  logStep('openDialogTab', `Open the tab: ${name}`);

  clickOnly(cy.get(DIALOG_TABS, quiet).filter(hasText(name), quiet));
});

Cypress.Commands.add('toggleDialogCheckbox', (label: string) => {
  logStep('toggleDialogCheckbox', `Toggle in dialog: ${label}`);

  clickOnly(cy.get(DIALOG_LABELS, quiet).filter(hasText(label), quiet).find('[role=checkbox]', quiet));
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

const findPageInput = (label: string) =>
  findInputFor(cy.get('label', quiet).not(DIALOG_LABELS).filter(hasText(label), quiet));

Cypress.Commands.add('typeInField', (label: string, text: string) => {
  logStep('typeInField', `Type in field "${label}": ${text}`);

  findPageInput(label).clear(quiet).type(text, quiet);
});

Cypress.Commands.add('fieldValue', (label: string) => {
  logStep('fieldValue', `Read field: ${label}`);

  return findPageInput(label).invoke(quiet, 'val');
});

Cypress.Commands.add('expectFieldValue', (label: string, value: string) => {
  logStep('expectFieldValue', `Expect field "${label}": ${value}`);

  findPageInput(label).should('have.value', value);
});

Cypress.Commands.add('typeInRichText', (text: string) => {
  logStep('typeInRichText', `Type in the rich text field: ${text}`);

  cy.get(RICH_TEXT, quiet).should('have.length', 1).click(quiet).type(text, quiet);
});

Cypress.Commands.add('expectRichText', (text: string) => {
  logStep('expectRichText', `Expect the rich text field to contain: ${text}`);

  cy.contains(RICH_TEXT, text, quiet).should('be.visible');
});

Cypress.Commands.add('saveForm', () => {
  logStep('saveForm', 'Save form');

  clickOnly(cy.get(PAGE_SUBMIT_BUTTON, quiet).not(DIALOG_SUBMIT_BUTTON).filter(hasText('Save'), quiet));
});

Cypress.Commands.add('uploadPickerImage', (file: string) => {
  logStep('uploadPickerImage', `Upload ${file} in the image picker`);

  cy.get(DIALOG_FILE_INPUT, quiet).selectFile(file, { force: true, ...quiet });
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
