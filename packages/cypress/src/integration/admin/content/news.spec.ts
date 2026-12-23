import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const news = MOCK_DATA.news[0];
const category = MOCK_DATA.categories[0];

describe('[Admin - Content - News]', () => {
  it('[Admin reviews the news overview]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/news');
    cy.contains('h1', 'News');

    cy.step('Every seeded post is listed with its category');
    cy.expectTableRows(MOCK_DATA.news.length);
    cy.contains('tr', news.title).should('contain', category.name);

    cy.step('The title opens the post');
    cy.contains('a', news.title).click();
    cy.location('pathname').should('eq', `/news/${news.slug}`);
    cy.contains('h1', news.title);
  });
});
