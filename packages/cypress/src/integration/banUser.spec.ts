import { MOCK_DATA } from '../data';
import { generateAlphaNumeric, getTenantUser } from '../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const regularUser = getTenantUser(MOCK_DATA.users.member_one);
const question = MOCK_DATA.questions[2];

describe('[Ban User]', () => {
  beforeEach(() => {
    cy.visit('/');
  });

  describe('[By Admin]', () => {
    it('[Admin can ban a regular user]', () => {
      const questionPath = `/questions/${question.slug}`;
      const reply = `Buy cheap shredders here ${generateAlphaNumeric(8).toLowerCase()}`;

      cy.step('Admin comments on a question');
      cy.signIn(admin.email, admin.password);
      cy.visit(questionPath);
      cy.addComment('Which screenings have worked for you?');

      cy.step('A member replies');
      cy.logout();
      cy.signIn(regularUser.email, regularUser.password);
      cy.visit(questionPath);
      cy.addReply(reply);

      cy.step('Admin is notified about the reply');
      cy.logout();
      cy.signIn(admin.email, admin.password);
      cy.waitForUnreadNotification();
      cy.reload();
      cy.expectNewNotification({
        content: reply,
        path: questionPath,
        username: regularUser.username,
      });

      cy.step('Go to regular user profile');
      cy.visit(`/u/${regularUser.username}`);

      cy.step('Ban button should be visible, next to the breadcrumbs');
      cy.get('[data-cy=breadcrumbsItem]').first().should('contain', 'Profiles');
      cy.get('[data-cy=BanUserButton]')
        .should('be.visible')
        .then(($button) => {
          const button = $button[0].getBoundingClientRect();
          cy.get('nav[aria-label=breadcrumb]').should(($breadcrumbs) => {
            const breadcrumbs = $breadcrumbs[0].getBoundingClientRect();
            expect(breadcrumbs.top).to.be.lessThan(button.bottom);
            expect(breadcrumbs.bottom).to.be.greaterThan(button.top);
          });
        });

      cy.step('Open ban modal');
      cy.get('[data-cy=BanUserButton]').click();
      cy.get('[data-cy="Confirm.modal: Modal"]').should('be.visible');
      cy.contains('Ban this user?');
      cy.contains("They'll be locked out of every community, not just this one.");

      cy.step('Confirm button should be disabled until checkbox is checked');
      cy.get('[data-cy="Confirm.modal: Confirm"]').should('be.disabled');

      cy.step('Check confirmation checkbox');
      cy.get('[data-cy="Confirm.modal: Checkbox"]').click({ force: true });

      cy.step('Confirm button should be enabled');
      cy.get('[data-cy="Confirm.modal: Confirm"]').should('not.be.disabled');

      cy.step('Confirm ban');
      cy.get('[data-cy="Confirm.modal: Confirm"]').click({ force: true});

      cy.step('Should show success toast and redirect');
      cy.contains('User banned successfully');

      cy.step('Banned user profile should show user not found');
      cy.visit(`/u/${regularUser.username}`, { failOnStatusCode: false });
      cy.url().should('include', `/u/${regularUser.username}`);
      cy.contains('User not found');

      cy.step('Notification for the reply is removed');
      cy.visit('/');
      cy.expectNoNotificationContaining(reply);
    });
  });
});
