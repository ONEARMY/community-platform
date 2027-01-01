import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

const openGuide = (title: string) => {
  cy.get('[data-sidebar=menu]').contains('a', title).click();
  cy.contains('h1', title);
};

describe('[Admin - Guides]', () => {
  it('[Admin clicks through every guide]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin');

    cy.step('The menu opens the list of guides');
    cy.get('[data-cy=header]').contains('a', 'Guides for Admins').click();
    cy.contains('h1', 'Guides for Admins');

    cy.step('The sidebar opens each guide');
    openGuide('Who can do what');
    cy.contains("Who can't be banned").should('be.visible');
    openGuide('Handle with care');
    openGuide('Not in the app yet');
    openGuide('Reviewing organisations');
    openGuide('Audience segments');
    openGuide('Badges');
    openGuide('Exporting user data');
    openGuide('Emails we send');
    openGuide('Our design guide');
  });
});
