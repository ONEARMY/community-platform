import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Admin - Settings - Colour theme]', () => {
  it('[Admin changes the colour theme]', () => {
    const newPrimary = '#2a9d8f';

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/theme');
    cy.contains('h1', 'Colour theme');
    cy.fieldValue('Primary').as('originalPrimary', { type: 'static' });

    cy.step('An invalid colour shows an error');
    cy.typeInField('Primary', 'orange');
    cy.saveForm();
    cy.expectToast('Use a hex colour, like #fff0b4');

    cy.step('A new primary colour changes the theme on public pages');
    cy.typeInField('Primary', newPrimary);
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');
    cy.visit('/news');
    cy.expectThemeColour('--color-primary', newPrimary);

    cy.step('Admin puts the primary colour back');
    cy.visit('/admin/settings/theme');
    cy.get('@originalPrimary').then((colour) => cy.typeInField('Primary', String(colour)));
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');
    cy.visit('/news');
    cy.get('@originalPrimary').then((colour) =>
      cy.expectThemeColour('--color-primary', String(colour)),
    );
  });
});
