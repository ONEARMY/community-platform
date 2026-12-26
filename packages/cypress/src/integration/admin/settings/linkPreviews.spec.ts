import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Admin - Settings - Link previews]', () => {
  it('[Admin changes how shared links look]', () => {
    const title = 'Join us and make things together';
    const description = 'People around the world sharing what they make.';

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/link-previews');
    cy.contains('h1', 'Link previews');

    cy.step('Admin edits the title, picture and description');
    cy.typeInField('Link preview title', 'Join us');
    cy.contains('7 / 90. Use at least 30.');
    cy.typeInField('Link preview title', title);
    cy.contains('Use at least 30.').should('not.exist');
    cy.contains('button', 'Choose picture').click();
    cy.uploadPickerImage('src/fixtures/images/howto-intro.jpg');
    cy.expectToast('Image uploaded.');
    cy.contains('[data-slot=dialog-content]', 'Crop picture');
    cy.get('button[aria-label="Move picture"]').type('{upArrow}{upArrow}');
    cy.contains('button', 'Use this crop').click();
    cy.get('[data-slot=dialog-content]').should('not.exist');
    cy.typeInField('Link preview description', description);

    cy.step('Admin sees how it will look in each app before saving');
    cy.contains('button', 'See link preview').click();
    cy.get('[data-slot=dialog-content]').should('contain', title).and('contain', description);
    cy.get('img[alt="Link preview"]').should('be.visible').and('have.prop', 'naturalWidth', 1200);
    ['Facebook', 'X', 'LinkedIn'].forEach((app) => {
      cy.get('[data-slot=dialog-content]').contains('button', new RegExp(`^${app}$`)).click();
      cy.get('[data-slot=dialog-content]').should('contain', title).find('img').should('be.visible');
    });
    cy.get('[data-slot=dialog-content]').contains('button', 'Close').click();
    cy.get('[data-slot=dialog-content]').should('not.exist');

    cy.step('Admin saves it');
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');

    cy.step('A shared community link previews as an invitation');
    cy.visit('/');
    cy.location('pathname').should('eq', '/news');
    cy.title().should('eq', 'News - Test Site');
    cy.get('meta[property="og:title"]').should('have.attr', 'content', title);
    cy.get('meta[property="og:description"]').should('have.attr', 'content', description);
    cy.get('meta[property="og:image"]')
      .should('have.attr', 'content')
      .and('include', `${Cypress.config('baseUrl')}/api/preview-image/settings/link-previews/howto-intro`)
      .and('include', '?crop=');

    cy.step('Search results keep the site description');
    cy.get('meta[name="description"]').should('have.attr', 'content', 'Test description');

    cy.step('Clearing it brings back the site name and description');
    cy.visit('/admin/settings/link-previews');
    cy.typeInField('Link preview title', ' ');
    cy.contains('button', 'Remove picture').click();
    cy.typeInField('Link preview description', ' ');
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');
    cy.visit('/news');
    cy.get('meta[property="og:title"]').should('have.attr', 'content', 'Test Site');
    cy.get('meta[property="og:description"]').should('have.attr', 'content', 'Test description');
    cy.get('meta[property="og:image"]').should('not.exist');
  });
});
