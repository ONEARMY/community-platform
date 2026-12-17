import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const newMessage = 'Come and see what we make together.';

describe('[Admin - Grow]', () => {
  it('[Admin sets the share page photos and message]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/share');
    cy.contains('h1', 'Grow');

    cy.step('Admin uploads a photo');
    cy.contains('button', 'Add photo').click();
    cy.uploadPickerImage('src/fixtures/images/howto-intro.jpg');
    cy.expectToast('Image uploaded.');
    cy.get('img[alt="Photo 1"]').should('be.visible');

    cy.step('Admin changes the message and saves');
    cy.typeInField('Message', newMessage);
    cy.contains('button', 'Save').click();
    cy.expectToast('Settings saved');

    cy.step('The share page shows the photo and the new message');
    cy.visit('/share');
    cy.contains('h1', 'Good things grow together');
    cy.get('[aria-labelledby=share-hero-heading] img').should('have.length', 1);
    cy.get('textarea').should('have.value', newMessage);

    cy.step('Admin removes the photo');
    cy.visit('/admin/settings/share');
    cy.get('button[aria-label="Remove photo 1"]').click();
    cy.contains('button', 'Save').click();
    cy.expectToast('Settings saved');
    cy.visit('/share');
    cy.contains('h1', 'Good things grow together');
    cy.get('[aria-labelledby=share-hero-heading] img').should('not.exist');
  });
});
