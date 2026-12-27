import { MOCK_DATA } from '../../../data';
import { generateAlphaNumeric, getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const newSupporter = getTenantUser(MOCK_DATA.users.member_one);

describe('[Admin - Settings - Welcome email]', () => {
  it('[Admin writes the welcome email]', () => {
    const fromName = 'The Recycling Team';
    const subject = 'Welcome aboard!';
    const body = `Thanks for backing us. ${generateAlphaNumeric(8)}`;

    cy.intercept('POST', '/api/admin/welcome-email/preview', {
      statusCode: 200,
      body: {},
    }).as('sendTestEmail');

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/welcome-email');
    cy.contains('h1', 'Welcome email');

    cy.step('Admin writes and saves the welcome email');
    cy.typeInField('From name', fromName);
    cy.typeInField('Subject', subject);
    cy.typeInRichText(body);
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');

    cy.step('The changes are kept after a reload');
    cy.reload();
    cy.expectFieldValue('From name', fromName);
    cy.expectFieldValue('Subject', subject);
    cy.expectRichText(body);

    cy.step('Admin sends a test email to themselves');
    cy.contains('button', 'Send test email to me').click();
    cy.wait('@sendTestEmail').its('request.body').should('deep.include', { fromName, subject });
    cy.expectToast('Test email sent to your address');

    cy.step('A new supporter gets the welcome email');
    cy.logout();
    cy.startMembershipInStripe(newSupporter.email);
    cy.expectEmail(newSupporter.email, subject, body);

    cy.step('Their profile shows the supporter badge');
    cy.visit(`/u/${newSupporter.username}`);
    cy.expectSupporterBadge();
  });
});
