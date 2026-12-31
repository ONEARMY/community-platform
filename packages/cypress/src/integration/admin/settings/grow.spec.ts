import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const newMessage = 'Come and see what we make together.';

describe('[Admin - Settings - Grow]', () => {
  it('[Admin sets the grow page photos and share message]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/grow');
    cy.contains('h1', 'Grow');

    cy.step('Admin uploads a photo');
    cy.contains('button', 'Add photo').click();
    cy.uploadPickerImage('src/fixtures/images/howto-intro.jpg');
    cy.expectToast('Image uploaded.');
    cy.get('img[alt="Photo 1"]').should('be.visible');

    cy.step('Admin changes the message and saves');
    cy.typeInField('Message', newMessage);
    cy.contains('button', 'Save').click();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');

    cy.step('The grow page shows the photo and the new message');
    cy.visit('/grow');
    cy.contains('h1', 'Good things grow together');
    cy.get('[aria-labelledby=grow-hero-heading] img').should('have.length', 1);
    cy.get('textarea').should('have.value', newMessage);

    cy.step('A shared community link shows its name and the photo');
    cy.visit('/');
    cy.location('pathname').should('eq', '/news');
    cy.title().should('eq', 'News - Test Site');
    cy.get('meta[property="og:title"]').should('have.attr', 'content', 'Test Site');
    cy.get('meta[property="og:image"]').should('have.attr', 'content').and('include', 'howto-intro');

    cy.step('Admin removes the photo');
    cy.visit('/admin/settings/grow');
    cy.get('button[aria-label="Remove photo 1"]').click();
    cy.contains('button', 'Save').click();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');
    cy.visit('/grow');
    cy.contains('h1', 'Good things grow together');
    cy.get('[aria-labelledby=grow-hero-heading] img').should('not.exist');
  });
});
