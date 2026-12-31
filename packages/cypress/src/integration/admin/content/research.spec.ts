import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const research = MOCK_DATA.research[1];
const draft = MOCK_DATA.research.find(({ is_draft, deleted }) => is_draft && !deleted)!;
const publishedCount = MOCK_DATA.research.filter(
  ({ is_draft, deleted }) => !is_draft && !deleted,
).length;

describe('[Admin - Content - Research]', () => {
  it('[Admin reviews the research overview]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/research');
    cy.contains('h1', 'Research');

    cy.step('Only published research is listed at first');
    cy.contains('State: Published');
    cy.contains(`${publishedCount} of ${MOCK_DATA.research.length}`);
    cy.expectTableRows(publishedCount);
    cy.contains('tr', draft.title).should('not.exist');

    cy.step('Admin shows drafts too');
    cy.contains('button', 'Filter').click();
    cy.contains('label', 'Draft').click();
    cy.location('search').should('eq', '?state=published%2Cdraft');
    cy.contains('State: Published, Draft');
    cy.expectTableRows(publishedCount + 1);
    cy.contains('tr', draft.title).should('contain', 'Draft');

    cy.step('Reset goes back to published research');
    cy.contains('button', 'Reset to default').click();
    cy.location('search').should('eq', '');
    cy.expectTableRows(publishedCount);
    cy.get('body').type('{esc}');

    cy.step('The title opens the research');
    cy.contains('a', research.title).click();
    cy.location('pathname').should('eq', `/research/${research.slug}`);
    cy.contains('h1', research.title);
  });
});
