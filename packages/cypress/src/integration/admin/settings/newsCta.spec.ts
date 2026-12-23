import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const spaceWithoutBadge = getTenantUser(MOCK_DATA.users.settings_workplace_new);
const membersOnlyNews = MOCK_DATA.news.find((item) => item.profile_badges?.length);

describe('[Admin - Settings - News CTA]', () => {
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
});
