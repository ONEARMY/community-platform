import { MOCK_DATA } from '../../../data';
import { generateAlphaNumeric, getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const { accepted, improvementsNeeded, rejected, toBeAccepted, toBeImproved, toBeRejected } =
  MOCK_DATA.organisations;

describe('[Admin - Audience - Organisations]', () => {
  it('[Admin reviews organisation applications and decides on them]', () => {
    const applicant = getTenantUser(toBeAccepted);

    cy.step('Applications awaiting moderation are shown by default');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/organisations');
    cy.contains('h1', 'Organisations');
    cy.contains('tr', toBeAccepted.displayName);
    cy.contains('tr', accepted.displayName).should('not.exist');

    cy.step('The status filter shows organisations in that status');
    cy.selectOption('Status', 'Improvements needed');
    cy.contains('tr', improvementsNeeded.displayName);
    cy.contains('tr', toBeAccepted.displayName).should('not.exist');
    cy.selectOption('Status', 'Rejected');
    cy.contains('tr', rejected.displayName);
    cy.selectOption('Status', 'Accepted');
    cy.contains('tr', accepted.displayName);
    cy.selectOption('Status', 'All');
    cy.contains('tr', accepted.displayName);
    cy.contains('tr', toBeAccepted.displayName);

    cy.step('Searching by username finds organisations in any status');
    cy.visit('/admin/organisations');
    cy.get('[aria-label="Search organisations"]').type(`${rejected.username}{enter}`);
    cy.openUserPanel(rejected.displayName, rejected.displayName);
    cy.contains('[data-slot=sheet-content] a', 'See live profile');
    cy.visit(`/u/${rejected.username}`);
    cy.location('pathname').should('eq', `/u/${rejected.username}`);

    cy.step('Before acceptance, the applicant sees their application is under review');
    cy.logout();
    cy.signIn(applicant.email, applicant.password);
    cy.get('[data-cy=organisation-moderation-banner]').should('be.visible');

    cy.step('Before acceptance, the public cannot see the applicant');
    cy.logout();
    cy.visit(`/u/${toBeAccepted.username}`);
    cy.contains('User not found').should('be.visible');

    cy.step('Admin accepts the application');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/organisations');
    cy.adminAction('Moderate', toBeAccepted.displayName);
    cy.selectDialogOption('Status', 'Accepted');
    cy.saveDialog();
    cy.expectToast('Moderation saved');

    cy.step('The accepted organisation leaves the queue');
    cy.contains('tr', toBeAccepted.displayName).should('not.exist');
    cy.selectOption('Status', 'All');
    cy.contains('tr', toBeAccepted.displayName).should('contain', 'Accepted');

    cy.step('The public can see the accepted organisation');
    cy.logout();
    cy.visit(`/u/${toBeAccepted.username}`);
    cy.contains(toBeAccepted.displayName).should('be.visible');

    cy.step('The accepted organisation no longer sees the under-review banner');
    cy.signIn(applicant.email, applicant.password);
    cy.visit(`/u/${toBeAccepted.username}`);
    cy.contains(toBeAccepted.displayName).should('be.visible');
    cy.get('[data-cy=organisation-moderation-banner]').should('not.exist');

    cy.step('Rejecting needs feedback');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/organisations');
    cy.adminAction('Moderate', toBeRejected.displayName);
    cy.selectDialogOption('Status', 'Rejected');
    cy.contains("They'll see this feedback and get an email.").should('be.visible');
    cy.saveDialog();
    cy.expectFieldError('Feedback (required)');

    cy.step('Admin rejects the application with feedback');
    cy.typeInDialog('Feedback (required)', 'We only list plastic recycling organisations.');
    cy.saveDialog();
    cy.expectToast('Moderation saved');

    cy.step('The rejected organisation leaves the queue');
    cy.contains('tr', toBeRejected.displayName).should('not.exist');
    cy.selectOption('Status', 'All');
    cy.contains('tr', toBeRejected.displayName).should('contain', 'Rejected');

    cy.step('The public cannot see the rejected organisation');
    cy.logout();
    cy.visit(`/u/${toBeRejected.username}`);
    cy.contains('User not found').should('be.visible');
  });

  it('[An organisation updates its application after feedback]', () => {
    const applicant = getTenantUser(toBeImproved);
    const feedback = `Please tell us more about the machines you use. ${generateAlphaNumeric(8)}`;

    cy.step('Asking for improvements needs feedback');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/organisations');
    cy.adminAction('Moderate', toBeImproved.displayName);
    cy.selectDialogOption('Status', 'Improvements needed');
    cy.contains("They'll see this feedback and get an email.").should('be.visible');
    cy.saveDialog();
    cy.expectFieldError('Feedback (required)');

    cy.step('Admin asks for improvements with feedback');
    cy.typeInDialog('Feedback (required)', feedback);
    cy.saveDialog();
    cy.expectToast('Moderation saved');
    cy.contains('tr', toBeImproved.displayName).should('not.exist');

    cy.step('The applicant gets the feedback by email');
    cy.expectEmail(
      applicant.email,
      'Almost there — your organisation profile needs a few changes',
      `What to update: ${feedback}`,
    );

    cy.step('The applicant sees the feedback in their settings');
    cy.logout();
    cy.signIn(applicant.email, applicant.password);
    cy.visit('/settings/profile');
    cy.get('[data-cy=organisation-moderation-details]').should('be.visible');
    cy.get('[data-cy=organisation-moderation-feedback]').should('contain', feedback);

    cy.step('The applicant updates their profile');
    cy.saveSettingsForm();

    cy.step('The application is back in the queue');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/organisations');
    cy.contains('tr', toBeImproved.displayName).should('contain', 'Awaiting moderation');
  });
});
