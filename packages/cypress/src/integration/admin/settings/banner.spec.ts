import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const text = 'Join us for the community call this Friday!';
const updatedText = 'The community call has moved to Saturday!';
const linkedPath = '/research';
const closedNote =
  "People who closed this banner won't see your changes. For a new announcement, delete this banner and create a new one.";

describe('[Admin - Settings - Banner]', () => {
  it('[Admin announces something to every visitor]', () => {
    cy.step('Admin creates a banner');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/banners');
    cy.contains('h1', 'Banner');
    cy.contains(closedNote).should('not.exist');
    cy.typeInField('Text', text);
    cy.typeInField('URL', `${Cypress.config('baseUrl')}${linkedPath}`);
    cy.contains('form button', 'Create').click();
    cy.expectToast('Banner created');
    cy.contains(closedNote).should('be.visible');

    cy.step('A logged-out visitor sees it on every page');
    cy.logout();
    cy.visitAndLoadBanner('/library');
    cy.expectBanner(text);
    cy.visitAndLoadBanner('/questions');
    cy.expectBanner(text);

    cy.step('Clicking it opens the URL');
    cy.clickBanner();
    cy.location('pathname').should('eq', linkedPath);

    cy.step('Closing it hides it, also after a reload');
    cy.expectBanner(text);
    cy.closeBanner();
    cy.expectNoBanner();
    cy.reloadAndLoadBanner();
    cy.expectNoBanner();

    cy.step('Admin logs in on the same browser and changes the text');
    cy.fillSignInForm(admin.email, admin.password);
    cy.get('[data-cy=user-menu]').should('be.visible');
    cy.visit('/admin/banners');
    cy.expectFieldValue('Text', text);
    cy.typeInField('Text', updatedText);
    cy.saveForm();
    cy.expectToast('Banner saved');
    cy.logout();

    cy.step('It stays hidden for someone who closed it');
    cy.visitAndLoadBanner('/library');
    cy.expectNoBanner();

    cy.step('Someone who has not closed it sees the new text');
    cy.clearLocalStorage();
    cy.visitAndLoadBanner('/library');
    cy.expectBanner(updatedText);

    cy.step('Admin deletes the banner');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/banners');
    cy.contains('button', 'Delete banner').click();
    cy.confirmDialog();
    cy.expectToast('Banner deleted');
    cy.contains(closedNote).should('not.exist');

    cy.step('Visitors no longer see a banner');
    cy.logout();
    cy.clearLocalStorage();
    cy.visitAndLoadBanner('/library');
    cy.expectNoBanner();
  });
});
