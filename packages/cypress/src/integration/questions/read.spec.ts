import { users } from 'oa-shared/mocks/data';
import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const question = MOCK_DATA.questions[0];

describe('[Questions]', () => {
  const howtoCreator = getTenantUser(users.howto_creator);

  describe('[List questions]', () => {
    it('[By Everyone]', () => {
      cy.visit(`/questions/`);

      cy.step('Has expected page title');
      cy.title().should('include', `Questions`);

      cy.step('Displays Item count');
      cy.expectListedItemCount('questions');

      cy.step('Questions display');

      cy.get('[data-cy=question-list-item]')
        .first()
        .within(() => {
          cy.get('[data-cy=question-list-item-title]');
          cy.get('[data-cy=category]');
          cy.get('[data-cy=question-list-item-avatar]');
          cy.get('[data-cy=question-list-item-description]');
          cy.get('[data-cy=question-list-item-comments]');
        });
    });
  });

  describe('[Individual questions]', () => {
    it('[By Everyone]', () => {
      const { description, slug, title } = question;

      const pageTitle = `${title} - Question - Test Site`;

      cy.step('Can visit question');
      cy.visit(`/questions/${slug}`);

      cy.step('All metadata visible');
      cy.get('[data-cy=ContentStatistics-views]').contains(/\d/);
      cy.get('[data-cy=ContentStatistics-following]').contains(/\d/);
      cy.get('[data-cy=ContentStatistics-useful]').contains(/\d/);
      cy.get('[data-cy=ContentStatistics-comments]').contains(/\d/);

      cy.step('[Populates title, SEO and social tags]');
      cy.title().should('eq', pageTitle);
      cy.get('meta[name="description"]').should('have.attr', 'content', description);

      // OpenGraph (facebook)
      cy.get('meta[property="og:title"]').should('have.attr', 'content', pageTitle);
      cy.get('meta[property="og:description"]').should('have.attr', 'content', description);

      // Twitter
      cy.get('meta[name="twitter:title"]').should('have.attr', 'content', pageTitle);
      cy.get('meta[name="twitter:description"]').should('have.attr', 'content', description);
      cy.step('Website is clickable');
      cy.contains('a', 'https://www.onearmy.earth/');

      cy.step('Breadcrumbs work');
      cy.get('[data-cy=breadcrumbsItem]').first().should('contain', 'Questions');
      cy.get('[data-cy=breadcrumbsItem]').first().children().should('have.attr', 'href').and('equal', `/questions`);

      cy.get('[data-cy=breadcrumbsItem]').eq(1).should('contain', 'Machines');

      cy.get('[data-cy=breadcrumbsItem]').eq(2).should('contain', title);

      cy.step('Logged in users can complete actions');
      cy.signIn(howtoCreator.email, howtoCreator.password);
      cy.visit(`/questions/${slug}`); // Page doesn't reload after login
    });
  });

  describe('[Useful votes]', () => {
    const questionUrl = `/questions/${question.slug}`;

    it('[Logged-out visitor is asked to log in to mark a question as useful]', () => {
      cy.visit(questionUrl);
      cy.clickUsefulLoggedOut();
      cy.expectLoginWithReturnTo(questionUrl);
    });

    it('[Member marks a question as useful]', () => {
      cy.signIn(howtoCreator.email, howtoCreator.password);
      cy.visitWithUsefulVote(questionUrl);

      cy.usefulCount().then((count) => {
        cy.step('Marking it as useful adds one to the count');
        cy.clickUseful();
        cy.contains('button', 'Marked as useful');
        cy.expectUsefulCount(count + 1);

        cy.step('The vote is still there on the next visit');
        cy.visitWithUsefulVote(questionUrl);
        cy.contains('button', 'Marked as useful');
        cy.expectUsefulCount(count + 1);

        cy.step('Clicking again takes it back');
        cy.clickUseful();
        cy.contains('button', 'Mark as useful');
        cy.expectUsefulCount(count);

        cy.step('The vote is still gone on the next visit');
        cy.visitWithUsefulVote(questionUrl);
        cy.contains('button', 'Mark as useful');
        cy.expectUsefulCount(count);
      });
    });
  });
});
