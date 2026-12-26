import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const space = getTenantUser(MOCK_DATA.organisations.accepted);
const year = new Date().getFullYear();

describe('[Admin - Audience - Impact]', () => {
  it('[Admin chooses what spaces can report]', () => {
    cy.step('Admin adds a metric and highlights it');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/impact');
    cy.contains('h1', 'Impact');
    cy.contains('button', 'New metric').click();
    cy.typeInDialog('Label', 'Trees planted');
    cy.typeInDialog('Question', 'How many trees did you plant?');
    cy.typeInDialog('Unit (optional)', 'trees');
    cy.contains('label', 'Highlight on profiles').click();
    cy.saveDialog();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');
    cy.contains('tr', 'Trees planted').should('contain', 'Highlighted');

    cy.step('A space fills it in from their settings, with a metric that is not highlighted');
    cy.logout();
    cy.signIn(space.email, space.password);
    cy.visit('/settings');
    cy.setSettingImpactData(year, [
      { name: 'volunteers', value: 12 },
      { name: 'trees-planted', value: 250 },
    ]);

    cy.step('Their profile shows the highlighted metric first');
    cy.logout();
    cy.visit(`/u/${space.username}`);
    cy.expectFirstImpactTile('Trees planted', '250 trees');
    cy.get('[data-cy=ImpactPanel]').should('not.contain', 'Volunteers');

    cy.step('Admin archives the metric');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/impact');
    cy.adminAction('Archive', 'Trees planted');
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');
    cy.contains('tr', 'Trees planted').should('contain', 'Archived');

    cy.step('The profile no longer shows it, and keeps the other metric');
    cy.logout();
    cy.visit(`/u/${space.username}`);
    cy.get('[data-cy=ImpactPanel]')
      .should('contain', 'Volunteers')
      .and('contain', '12 people')
      .and('not.contain', 'Trees planted');
  });
});
