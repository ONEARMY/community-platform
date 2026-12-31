import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const spaceProfile = getTenantUser(MOCK_DATA.users.settings_workplace_new);

const newType = {
  displayName: 'Recycling Lab',
  name: 'recycling lab',
  order: '6',
  mapPinName: 'Recycling Lab',
  description: 'Labs that turn plastic waste into new products.',
};

describe('[Admin - Audience - Profile Types]', () => {
  beforeEach(() => {
    cy.stubMapTiles();
    cy.interceptMapPins();
  });

  it('[Admin can manage profile types]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/profile-types');
    cy.contains('h1', 'Profile Types');

    cy.step('Admin cannot add a new profile type if form fields are empty');
    cy.contains('button', 'New Profile Type').click();
    cy.get('#profile-type-name').type('Testy McTestFace');
    cy.saveDialog();
    cy.expectFieldError('Map Pin Name');
    cy.get('[data-slot=dialog-close]').click();
    cy.get('body').should('not.contain', 'Testy McTestFace');

    cy.step('Admin can add a space profile type');
    cy.contains('button', 'New Profile Type').click();
    cy.typeInDialog('Name', newType.displayName);
    cy.typeInDialog('Order', newType.order);
    cy.typeInDialog('Map Pin Name', newType.mapPinName);
    cy.selectDialogOption('Is A Space', 'Yes');
    cy.saveDialog();
    cy.expectToast('Profile type created');
    cy.contains('tr', newType.displayName).should('contain', 'Yes');

    cy.step('A space profile can choose the new type as its focus');
    cy.logout();
    cy.signIn(spaceProfile.email, spaceProfile.password);
    cy.visit('/settings/profile');
    cy.openFocusChoices();
    cy.expectFocusChoice(newType.displayName);

    cy.step('The new type is in the map filter window');
    cy.logout();
    cy.visit('/map');
    cy.waitForMapPins();
    cy.openMapFilters();
    cy.expectMapFilterProfile(newType.displayName);

    cy.step('Admin can edit the new profile type');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/profile-types');
    cy.adminAction('Edit', newType.name);
    cy.typeInDialog('Description', newType.description);
    cy.saveDialog();
    cy.expectToast('Profile type saved');
    cy.contains('tr', newType.description);

    cy.step('Admin cannot delete a profile type that is in use');
    cy.expectDeleteBlocked('member', 'Cannot be deleted');

    cy.step('Admin can delete the new profile type after confirming');
    cy.adminAction('Delete', newType.name);
    cy.confirmDialog();
    cy.expectToast('Profile type deleted');
    cy.contains('tr', newType.description).should('not.exist');
  });
});
