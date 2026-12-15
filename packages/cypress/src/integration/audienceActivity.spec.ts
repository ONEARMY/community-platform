import { MOCK_DATA } from '../data';
import { generateNewUserDetails } from '../utils/TestUtils';

describe('[Audience activity]', () => {
  it('separates visiting from doing', () => {
    const user = generateNewUserDetails();
    const question = MOCK_DATA.questions[2];

    cy.signUpCompletedUser(user);

    cy.step('Opening a page updates last_visited and leaves last_active alone');
    cy.task('getProfileByUsername', user.username).then((before: any) => {
      cy.intercept('GET', '/api/profile').as('profile');
      cy.visit('/questions');
      cy.wait('@profile');

      cy.task('getProfileByUsername', user.username).then((afterVisit: any) => {
        expect(afterVisit.last_visited).to.not.equal(before.last_visited);
        expect(afterVisit.last_active).to.equal(before.last_active);

        cy.step('Posting a comment updates last_active');
        cy.visit(`/questions/${question.slug}`);
        const comment = `Visiting is not the same as taking part. ${user.username}`;
        cy.addComment(comment);
        cy.contains(comment).should('be.visible');

        cy.task('getProfileByUsername', user.username).then((afterComment: any) => {
          expect(afterComment.last_active).to.not.equal(afterVisit.last_active);
        });
      });
    });
  });
});
