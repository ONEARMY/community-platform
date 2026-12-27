import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const proBadge = MOCK_DATA.badges.find((badge) => badge.name === 'pro');
const newBadge = { name: 'volunteer', displayName: 'Volunteer' };

const openMembersOnlyNews = () => {
  cy.visit('/news/create');
  cy.contains('button', 'Members only').click();
  cy.contains('label', proBadge.display_name);
};

describe('[Admin - Audience - Badges]', () => {
  it('[Admin can manage badges]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/badges');
    cy.contains('h1', 'Badges');

    cy.step('Admin cannot disable a badge that people hold');
    cy.expectDisableBlocked(proBadge.display_name, "This badge can't be disabled: held by");

    cy.step('Admin can add a badge');
    cy.contains('button', 'New Badge').click();
    cy.get('#badge-name').type(newBadge.name);
    cy.get('#badge-display-name').type(newBadge.displayName);
    cy.contains('button', 'Choose image').click();
    cy.uploadPickerImage('src/fixtures/images/avatar.jpg');
    cy.expectToast('Image uploaded.');
    cy.contains('[data-slot=dialog-content]', 'Choose an image').should('not.exist');
    cy.intercept('POST', '**/api/admin/profile-badges*').as('createBadge');
    cy.saveDialog();
    cy.wait('@createBadge').then(({ response }) => {
      expect(response?.statusCode, JSON.stringify(response?.body)).to.equal(201);
    });
    cy.expectToast('Badge created');
    cy.contains('tr', newBadge.name);

    cy.step('News can be limited to the new badge');
    openMembersOnlyNews();
    cy.contains('label', newBadge.displayName);

    cy.step('Admin can disable a badge that is not in use');
    cy.visit('/admin/badges');
    cy.adminAction('Disable', newBadge.displayName);
    cy.confirmDialog();
    cy.expectToast('Badge disabled');
    cy.contains('tr', newBadge.name).should('contain', 'Disabled');

    cy.step('News can no longer be limited to the disabled badge');
    openMembersOnlyNews();
    cy.contains('label', newBadge.displayName).should('not.exist');

    cy.step('Admin can delete the disabled badge');
    cy.visit('/admin/badges');
    cy.adminAction('Delete', newBadge.displayName);
    cy.confirmDialog();
    cy.expectToast('Badge deleted');
    cy.contains('tr', newBadge.name).should('not.exist');
  });
});
