import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Admin - Settings - Link previews]', () => {
  it('[Admin changes the description in link previews]', () => {
    const description = 'People around the world sharing what they make.';

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/link-previews');
    cy.contains('h1', 'Link previews');

    cy.step('Admin saves a description');
    cy.typeInField('Link preview description', description);
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');

    cy.step('A shared community link previews as an invitation');
    cy.visit('/');
    cy.location('pathname').should('eq', '/news');
    cy.title().should('eq', 'News - Test Site');
    cy.get('meta[property="og:title"]').should('have.attr', 'content', 'Test Site');
    cy.get('meta[property="og:description"]').should('have.attr', 'content', description);

    cy.step('Search results keep the site description');
    cy.get('meta[name="description"]').should('have.attr', 'content', 'Test description');

    cy.step('Clearing it brings back the site description');
    cy.visit('/admin/settings/link-previews');
    cy.typeInField('Link preview description', ' ');
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');
    cy.visit('/news');
    cy.get('meta[property="og:description"]').should('have.attr', 'content', 'Test description');
  });
});
