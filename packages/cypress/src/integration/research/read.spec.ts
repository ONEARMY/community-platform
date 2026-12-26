import { users } from 'oa-shared/mocks/data';
import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const article = Object.values(MOCK_DATA.research)[0];
const member = getTenantUser(users.howto_creator);

describe('[Research]', () => {
  const { description, slug, title } = article;

  const authoredResearchArticleUrl = '/research/a-test-research';
  // const image = updates[0].images[0].publicUrl
  const pageTitle = `${title} - Research - Test Site`;
  const researchArticleUrl = `/research/${slug}`;

  describe('[Read a research article]', () => {
    const demoAdmin = getTenantUser(users.admin);
    const demoUser = getTenantUser(users.subscriber);

    describe('[By Everyone]', () => {
      it('[List View]', () => {
        cy.visit('/research');

        cy.step('Has expected page title');
        cy.title().should('include', `Research`);

        cy.step('Displays Item count');
        cy.expectListedItemCount('research');

        cy.step('Can search for items');
        cy.get('[data-cy=research-search-box]').click().type('qwerty');
        cy.get('[data-cy=ResearchListItem]').its('length').should('be.eq', 2);

        cy.step('All basic info displayed on each card');
        const researchTitle = 'Qwerty';
        const researchUrl = '/research/qwerty';

        cy.get('[data-cy=ResearchList]').within(() => {
          cy.contains(researchTitle).should('be.visible');
          cy.get('[data-cy=Username]').contains('event_reader');
          cy.get('[data-cy=category]').contains('Machines');
          cy.get('a').should('have.attr', 'href').and('eq', researchUrl);
          cy.get('[data-cy=ItemResearchStatus]').contains('In Progress');
          cy.get('[data-cy=ItemUsefulText]');
          cy.get('[data-cy=ItemCommentText]');
          cy.get('[data-cy=ItemUpdateText]');
        });

        cy.step('Can clear search');
        cy.get('[data-cy=close]').click();
        cy.get('[data-cy=ResearchListItem]').its('length').should('be.above', 2);

        cy.step('Can select a category to limit items displayed');
        cy.get('[data-cy=category]').contains('Machines');
        cy.get('[data-cy=CategoryHorizonalList]').within(() => {
          cy.contains('Moulds').click();
        });
        cy.get('[data-cy=CategoryHorizonalList-Item-active]');
        cy.get('[data-cy=category]').contains('Moulds');
        cy.get('[data-cy=category]').contains('Machines').should('not.exist');

        cy.step('Can remove the category filter by selecting it again');
        cy.get('[data-cy=CategoryHorizonalList]').within(() => {
          cy.contains('Moulds').click();
        });
        cy.get('[data-cy=category]').contains('Machines');

        cy.step('Can filter by research status');
        cy.get('[data-cy=ItemResearchStatus]').contains('In Progress');
        cy.contains('Filter by status').click({ force: true });
        cy.contains('Completed').click({ force: true });
        cy.get('[data-cy=ItemResearchStatus]').contains('Completed');
        cy.get('[data-cy=ItemResearchStatus]').contains('In progress').should('not.exist');
      });

      it('[Visible to everyone]', () => {
        cy.step('Can visit research');
        cy.visit(researchArticleUrl);

        cy.title().should('eq', `${article.title} - Research - Test Site`);

        cy.step('All metadata visible');
        cy.get('[data-cy=ContentStatistics-views]').contains(/\d/);
        cy.get('[data-cy=ContentStatistics-following]').contains(/\d/);
        cy.get('[data-cy=ContentStatistics-useful]').contains(/\d/);
        cy.get('[data-cy=ContentStatistics-comments]').contains(/\d/);
        cy.get('[data-cy=ContentStatistics-updates]').contains(/\d/);

        cy.step('[Populates title, SEO and social tags]');
        cy.title().should('eq', pageTitle);
        cy.get('meta[name="description"]').should('have.attr', 'content', description);

        // OpenGraph (facebook)
        cy.get('meta[property="og:title"]').should('have.attr', 'content', article.title);
        cy.get('meta[property="og:description"]').should('have.attr', 'content', description);
        // cy.get('meta[property="og:image"]').should(
        //   'have.attr',
        //   'content',
        //   image,
        // )

        // Twitter
        cy.get('meta[name="twitter:title"]').should('have.attr', 'content', article.title);
        cy.get('meta[name="twitter:description"]').should('have.attr', 'content', description);
        // cy.get('meta[name="twitter:image"]').should(
        //   'have.attr',
        //   'content',
        //   image,
        // )

        cy.step('Breadcrumbs work');
        cy.get('[data-cy=breadcrumbsItem]').first().should('contain', 'Research');
        cy.get('[data-cy=breadcrumbsItem]').first().children().should('have.attr', 'href').and('equal', `/research`);

        cy.get('[data-cy=breadcrumbsItem]').eq(2).should('contain', article.title);

        cy.step('Existing comments and replies are shown');
        cy.get('[data-cy="HideDiscussionContainer:button"]').first().click();
        cy.get('[data-cy=comment-text]').contains('First comment');
        cy.get('[data-cy=show-replies]').first().click();
        cy.get('[data-cy="ReplyItem"]').contains('First Reply');

        cy.step('Can get and paste update anchor');
        cy.get('[data-cy=ResearchLinkToUpdate]').last().click();
        cy.window().then((window) => {
          window.navigator.clipboard.readText().then((clipboardItem) => {
            cy.visit(clipboardItem);
            cy.contains(article.title);
          });
        });
      });
    });
  });

  describe('[Useful votes]', () => {
    it('[Logged-out visitor is asked to log in to mark research as useful]', () => {
      cy.visit(researchArticleUrl);
      cy.clickUsefulLoggedOut();
      cy.expectLoginWithReturnTo(researchArticleUrl);
    });

    it('[Member marks research as useful]', () => {
      cy.signIn(member.email, member.password);
      cy.visitWithUsefulVote(researchArticleUrl);

      cy.usefulCount().then((count) => {
        cy.step('Marking it as useful adds one to the count');
        cy.clickUseful();
        cy.contains('button', 'Marked as useful');
        cy.expectUsefulCount(count + 1);

        cy.step('The vote is still there on the next visit');
        cy.visitWithUsefulVote(researchArticleUrl);
        cy.contains('button', 'Marked as useful');
        cy.expectUsefulCount(count + 1);

        cy.step('Clicking again takes it back');
        cy.clickUseful();
        cy.contains('button', 'Mark as useful');
        cy.expectUsefulCount(count);

        cy.step('The vote is still gone on the next visit');
        cy.visitWithUsefulVote(researchArticleUrl);
        cy.contains('button', 'Mark as useful');
        cy.expectUsefulCount(count);
      });
    });
  });
});
