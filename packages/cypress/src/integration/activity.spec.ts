import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

type ActivityDates = { last_active: string | null; last_visited: string | null };

describe('[Activity]', () => {
  it('[Opening a page is a visit, posting a comment is activity]', () => {
    const user = getTenantUser(MOCK_DATA.users.member_one);
    const question = MOCK_DATA.questions[0];
    let before: ActivityDates;

    cy.signIn(user.email, user.password);
    cy.intercept({ method: 'GET', pathname: '/api/profile' }).as('profile');
    cy.visit(`/questions/${question.slug}`);
    cy.wait('@profile');
    cy.task('getProfileByUsername', user.username).then((profile) => {
      before = profile as ActivityDates;
    });

    cy.step('Opening a page updates the visit date only');
    cy.reload();
    cy.wait('@profile');
    cy.task('getProfileByUsername', user.username).then((profile) => {
      const after = profile as ActivityDates;
      expect(after.last_visited).not.to.eq(before.last_visited);
      expect(after.last_active).to.eq(before.last_active);
    });

    cy.step('Posting a comment updates the activity date');
    cy.addComment(`Visiting is not the same as taking part. ${user.username}`);
    cy.task('getProfileByUsername', user.username).then((profile) => {
      expect((profile as ActivityDates).last_active).not.to.eq(before.last_active);
    });
  });
});
