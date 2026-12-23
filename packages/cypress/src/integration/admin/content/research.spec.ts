import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const research = MOCK_DATA.research[1];

describe('[Admin - Content - Research]', () => {
  it('[Admin reviews the research overview]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/research');
    cy.contains('h1', 'Research');

    cy.step('Every seeded research is listed');
    cy.expectTableRows(MOCK_DATA.research.length);

    cy.step('The title opens the research');
    cy.contains('a', research.title).click();
    cy.location('pathname').should('eq', `/research/${research.slug}`);
    cy.contains('h1', research.title);
  });
});
