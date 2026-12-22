import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const spaceWithoutBadge = getTenantUser(MOCK_DATA.users.settings_workplace_new);
const membersOnlyNews = MOCK_DATA.news.find((item) => item.profile_badges?.length);

describe('[Admin - Settings]', () => {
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

  it('[Admin changes the call to action on members-only news]', () => {
    const title = 'Join PRO to read on';
    const body = 'PRO members get every update first.';

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/news-cta');
    cy.contains('h1', 'News CTA');

    cy.step('Admin saves a new title and body');
    cy.typeInField('Title', title);
    cy.typeInField('Body', body);
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');

    cy.step('Someone without the badge sees them on a members-only post');
    cy.logout();
    cy.signIn(spaceWithoutBadge.email, spaceWithoutBadge.password);
    cy.visit(`/news/${membersOnlyNews.slug}`);
    cy.expectNewsMemberCta(title);
    cy.expectNewsMemberCta(body);
  });

  it('[Admin writes the welcome email]', () => {
    const fromName = 'The Recycling Team';
    const subject = 'Welcome aboard!';
    const body = 'Thanks for backing us.';

    cy.intercept('POST', '/api/admin/welcome-email/preview', {
      statusCode: 200,
      body: {},
    }).as('sendTestEmail');

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/settings/welcome-email');
    cy.contains('h1', 'Welcome email');

    cy.step('Admin writes and saves the welcome email');
    cy.typeInField('From name', fromName);
    cy.typeInField('Subject', subject);
    cy.typeInRichText(body);
    cy.saveForm();
    cy.expectToast('Saved. It can take up to an hour to show everywhere.');

    cy.step('The changes are kept after a reload');
    cy.reload();
    cy.expectFieldValue('From name', fromName);
    cy.expectFieldValue('Subject', subject);
    cy.expectRichText(body);

    cy.step('Admin sends a test email to themselves');
    cy.contains('button', 'Send test email to me').click();
    cy.wait('@sendTestEmail').its('request.body').should('deep.include', { fromName, subject });
    cy.expectToast('Test email sent to your address');
  });
});
