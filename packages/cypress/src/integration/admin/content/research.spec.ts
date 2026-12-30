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
    cy.contains('button', 'State Published');
    cy.contains(`${publishedCount} of ${MOCK_DATA.research.length}`);
    cy.expectTableRows(publishedCount);
    cy.contains('tr', draft.title).should('not.exist');

    cy.step('Admin shows drafts too');
    cy.contains('button', 'State Published').click();
    cy.contains('label', 'Draft').click();
    cy.location('search').should('eq', '?state=published%2Cdraft');
    cy.contains('button', 'State Published, Draft');
    cy.expectTableRows(publishedCount + 1);
    cy.contains('tr', draft.title).should('contain', 'Draft');

    cy.step('Reset goes back to published research');
    cy.get('body').type('{esc}');
    cy.contains('button', 'Reset').click();
    cy.location('search').should('eq', '');
    cy.expectTableRows(publishedCount);

    cy.step('Admin searches for a published research title');
    cy.get('[aria-label="Search by title or author"]').type(`${research.title}{enter}`);
    cy.location('search').should(
      'eq',
      `?${new URLSearchParams({ q: research.title })}`,
    );
    cy.expectTableRows(1);
    cy.contains('tr', research.title);

    cy.step('Admin searches for a draft research title');
    cy.get('[aria-label="Search by title or author"]').clear().type(`${draft.title}{enter}`);
    cy.contains('No matches in this state.');
    cy.contains('tr', draft.title).should('not.exist');

    cy.step('Admin shows the draft from the other states');
    cy.contains('button', 'Show 1 in other states').click();
    cy.location('search').should(
      'eq',
      `?${new URLSearchParams({ q: draft.title, state: 'all' })}`,
    );
    cy.expectTableRows(1);
    cy.contains('tr', draft.title).should('contain', 'Draft');

    cy.step('Reset clears the search and the filters');
    cy.contains('button', 'Reset').click();
    cy.location('search').should('eq', '');
    cy.get('[aria-label="Search by title or author"]').should('have.value', '');
    cy.expectTableRows(publishedCount);

    cy.step('The title opens the research');
    cy.contains('a', research.title).click();
    cy.location('pathname').should('eq', `/research/${research.slug}`);
    cy.contains('h1', research.title);
  });
});
