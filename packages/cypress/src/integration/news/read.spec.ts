import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const news = MOCK_DATA.news[0];
const supportersNews = MOCK_DATA.news.find((item) => item.slug === 'thank-you-supporters');
const badgeHolder = getTenantUser(MOCK_DATA.users.subscriber);

describe('[News.Read]', () => {
  describe('[List news]', () => {
    it('[By Everyone]', () => {
      cy.visit(`/news/`);
      cy.step('Has expected page title');
      cy.title().should('include', `News`);

      cy.step('News displays expected fields');
      cy.get('[data-cy=news-list-item]')
        .first()
        .within(() => {
          cy.get('[data-cy=news-list-item-title]');
          cy.get('[data-cy=news-list-item-summary]');
        });
    });
  });

  describe('[Individual news]', () => {
    it('[By Everyone]', () => {
      const { summary, slug, title } = news;

      const pageTitle = `${title} - News - Test Site`;

      cy.step('Can visit news');
      cy.visit(`/news/${slug}`);

      cy.step('All metadata visible');
      cy.get('[data-cy=ContentStatistics-views]').contains(/\d/);
      cy.get('[data-cy=ContentStatistics-following]').contains(/\d/);
      cy.get('[data-cy=ContentStatistics-comments]').contains(/\d/);

      cy.step('[Populates title, SEO and social tags]');
      cy.title().should('eq', pageTitle);
      cy.get('meta[name="description"]').should('have.attr', 'content', summary);

      // OpenGraph (facebook)
      cy.get('meta[property="og:title"]').should('have.attr', 'content', pageTitle);
      cy.get('meta[property="og:description"]').should('have.attr', 'content', summary);

      // Twitter
      cy.get('meta[name="twitter:title"]').should('have.attr', 'content', pageTitle);
      cy.get('meta[name="twitter:description"]').should('have.attr', 'content', summary);
      cy.step('Website is clickable');
      cy.contains('a', 'OneArmy').should('have.attr', 'href', 'https://www.onearmy.earth/');

      cy.step('Breadcrumbs work');
      cy.get('[data-cy=breadcrumbsItem]').first().should('contain', 'News');
      cy.get('[data-cy=breadcrumbsItem]').first().children().should('have.attr', 'href').and('equal', `/news`);

      cy.get('[data-cy=breadcrumbsItem]').eq(1).should('contain', title);

      cy.step('Existing comments and replies are shown');
      cy.get('[data-cy=comment-text]').contains('First comment');
      cy.get('[data-cy=show-replies]').first().click();
      cy.get('[data-cy="ReplyItem"]').contains('First Reply');

      cy.step('News images are clickable');

      // Check content images
      cy.get('[data-cy=news-body] img').first().should('have.css', 'cursor', 'pointer').click();

      // Lightbox should open
      cy.get('.pswp').should('be.visible').and('have.class', 'pswp--open');
      cy.get('.pswp').should(($pswp) => {
        const animated = [$pswp[0], $pswp.find('.pswp__bg')[0]];
        const finished = animated.some(
          (el) => el && getComputedStyle(el).transitionProperty === 'none',
        );
        expect(finished, 'lightbox opening animation finished').to.be.true;
      });

      // Close lightbox
      cy.get('button[title="Close"]').click();
      cy.get('.pswp').should('not.exist');
    });

    it('[By a logged out member, from a news email]', () => {
      const path = `/news/${supportersNews.slug}`;

      cy.step('The comment button in the email opens a locked post');
      cy.visit(`${path}?utm_source=notification&utm_medium=email#discussion`);
      cy.contains('h1', supportersNews.title);
      cy.contains(supportersNews.body).should('not.exist');
      cy.expectNewsMemberCta('Good to see you again!');
      cy.expectNewsMemberCta('Log in to read this post and join the conversation.');

      cy.step('Log in remembers the post and the comments');
      cy.clickNewsCtaLogIn();
      cy.expectLoginWithReturnTo(`${path}#discussion`);
      cy.submitLogInForm(badgeHolder.email, badgeHolder.password);

      cy.step('The member lands on the comments, with the post unlocked');
      cy.location('pathname').should('eq', path);
      cy.location('search').should('eq', '');
      cy.location('hash').should('eq', '#discussion');
      cy.contains(supportersNews.body);
      cy.expectNoNewsMemberCta();
      cy.expectCommentsInView();
    });
  });
});
