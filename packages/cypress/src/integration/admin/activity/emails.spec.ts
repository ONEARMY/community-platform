import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const news = MOCK_DATA.news[0];

describe('[Admin - Activity - Emails]', () => {
  it('[Admin sees how many people opened a news email]', () => {
    cy.step('A news email goes to four people');
    cy.task('recordNewsEmails', {
      slug: news.slug,
      emails: [
        [
          { status: 'delivered', minute: 1 },
          { status: 'opened', minute: 2 },
          { status: 'opened', minute: 2 },
          { status: 'opened', minute: 3 },
        ],
        [
          { status: 'opened', minute: 2 },
          { status: 'delivered', minute: 1 },
        ],
        [{ status: 'delivered', minute: 1 }],
        [
          { status: 'delivered', minute: 1 },
          { status: 'bounced', minute: 2 },
        ],
      ],
    });

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/emails');
    cy.contains('h1', 'Emails');

    cy.contains('tr', news.title).within(() => {
      cy.step('The email that was sent back is not counted as delivered');
      cy.get('td').eq(2).should('have.text', '3');
      cy.get('td').eq(5).should('have.text', '1');

      cy.step('Each person who opened it counts once, even if we hear about the delivery late');
      cy.get('td').eq(3).should('have.text', '2 (66.7%)');

      cy.step('Total opens leaves out the one reported twice');
      cy.get('td').eq(4).should('have.text', '3');
    });
  });
});
