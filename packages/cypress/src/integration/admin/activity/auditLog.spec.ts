import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const { toBeAccepted } = MOCK_DATA.organisations;

describe('[Admin - Activity - Audit log]', () => {
  it('[Admin sees who approved an organisation]', () => {
    cy.step('Admin approves an organisation');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/organisations');
    cy.adminAction('Moderate', toBeAccepted.displayName);
    cy.selectDialogOption('Status', 'Accepted');
    cy.saveDialog();
    cy.expectToast('Moderation saved');

    cy.step('The audit log shows the status before and after');
    cy.visit('/admin/audit-log');
    cy.contains('h1', 'Audit log');
    cy.expectStatusChange(toBeAccepted.displayName, 'Awaiting moderation', 'Accepted');

    cy.step('It shows who made the change');
    cy.contains('tr', toBeAccepted.displayName)
      .contains('a', admin.displayName)
      .should('have.attr', 'href', `/u/${admin.username}`);

    cy.step('The public can see the approved organisation');
    cy.logout();
    cy.visit(`/u/${toBeAccepted.username}`);
    cy.contains(toBeAccepted.displayName).should('be.visible');
  });
});
