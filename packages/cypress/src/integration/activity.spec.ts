import { MOCK_DATA } from '../data';
import { generateAlphaNumeric, getTenantUser } from '../utils/TestUtils';

type ActivityDates = { last_active: string | null; last_visited: string | null };

const POLL_INTERVAL_MS = 250;
const POLL_ATTEMPTS = 40;

function waitForNewActivityDate(username: string, previous: string | null, attemptsLeft = POLL_ATTEMPTS) {
  cy.task('getProfileByUsername', username, { log: false }).then((profile) => {
    if ((profile as ActivityDates).last_active !== previous) {
      return;
    }
    if (attemptsLeft === 0) {
      throw new Error(`The activity date for ${username} did not change`);
    }
    cy.wait(POLL_INTERVAL_MS, { log: false });
    waitForNewActivityDate(username, previous, attemptsLeft - 1);
  });
}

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
    cy.addComment(`Visiting is not the same as taking part. ${generateAlphaNumeric(8)}`);
    cy.then(() => waitForNewActivityDate(user.username, before.last_active));
  });
});
