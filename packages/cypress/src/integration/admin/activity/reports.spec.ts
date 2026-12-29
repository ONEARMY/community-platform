import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const member = getTenantUser(MOCK_DATA.users.howto_creator);
const { fromMember, fromVisitor } = MOCK_DATA.reports;

const note = 'I can see this on my phone too.';

describe('[Admin - Activity - Reports]', () => {
  it('[Admin deals with the problems people report]', () => {
    cy.step('The admin home page leads to the open reports');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin');
    cy.contains('a', 'Review reports').click();
    cy.location('pathname').should('eq', '/admin/reports');
    cy.contains('h1', 'Reports');

    cy.step('The newest report is open first, from a member');
    cy.expectSelectedReport(fromMember.details);
    cy.expectSelectedReport(member.email);

    cy.step("The admin opens a visitor's report, with its screenshot");
    cy.contains('table a', fromVisitor.details).click();
    cy.location('search').should('include', 'report=');
    cy.expectSelectedReport(fromVisitor.details);
    cy.expectSelectedReport(fromVisitor.email);
    cy.expectReportScreenshot();

    cy.step('The admin takes it on');
    cy.selectOption('Assigned to', admin.displayName);
    cy.expectToast('Report assigned');
    cy.contains('tr', fromVisitor.details).should('contain', admin.displayName);

    cy.step('They leave a private note for the other admins');
    cy.typeInField('Private notes', note);
    cy.contains('button', 'Add note').click();
    cy.expectToast('Note added');
    cy.contains('li', note).should('contain', admin.displayName);

    cy.step('The admin closes it, and it leaves the list of open reports');
    cy.contains('button', 'Close report').click();
    cy.expectToast('Report closed');
    cy.contains('table a', fromVisitor.details).should('not.exist');
    cy.contains('table a', fromMember.details);

    cy.step('Closed reports are in the filter, by reason');
    cy.contains('button', 'Filter').click();
    cy.contains('label', 'Closed').click();
    cy.contains('State: Open').should('not.exist');
    cy.contains('label', 'Content').click();
    cy.get('body').type('{esc}');
    cy.contains('table a', fromVisitor.details);
    cy.contains('table a', fromMember.details).should('not.exist');

    cy.step('The admin can reopen it');
    cy.contains('button', 'Reopen report').click();
    cy.expectToast('Report reopened');
    cy.contains('button', 'Close report');
  });
});
