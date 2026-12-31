import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const news = MOCK_DATA.news[0];
const category = MOCK_DATA.categories[0];
const otherNews = MOCK_DATA.news[1];
const otherCategory = MOCK_DATA.categories[1];
const otherCategoryCount = MOCK_DATA.news.filter((_, i) => i % 2 === 1).length;

describe('[Admin - Content - News]', () => {
  it('[Admin reviews the news overview]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/news');
    cy.contains('h1', 'News');

    cy.step('Every seeded post is listed with its category');
    cy.expectTableRows(MOCK_DATA.news.length);
    cy.contains('tr', news.title).should('contain', category.name);

    cy.step('The category filter shows only posts in that category');
    cy.contains('button', 'Filter').click();
    cy.selectOption('Category', otherCategory.name);
    cy.contains(`Category: ${otherCategory.name}`);
    cy.contains(`${otherCategoryCount} of ${MOCK_DATA.news.length}`);
    cy.expectTableRows(otherCategoryCount);
    cy.contains('tr', otherNews.title).should('contain', otherCategory.name);
    cy.contains('tr', news.title).should('not.exist');

    cy.step('Reset shows every post again');
    cy.contains('button', 'Reset to default').click();
    cy.location('search').should('eq', '');
    cy.get('body').type('{esc}');
    cy.expectTableRows(MOCK_DATA.news.length);

    cy.step('The title opens the post');
    cy.contains('a', news.title).click();
    cy.location('pathname').should('eq', `/news/${news.slug}`);
    cy.contains('h1', news.title);
  });
});
