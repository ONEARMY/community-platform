import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const remake = MOCK_DATA.remakes[0];
const project = MOCK_DATA.projects.find(({ slug }) => slug === remake.projectSlug)!;
const creator = Object.values(MOCK_DATA.users).find(
  ({ username }) => username === remake.createdBy,
)!;

describe('[Admin - Content - Remakes]', () => {
  it('[Admin reviews the remakes overview]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/remakes');
    cy.contains('h1', 'Remakes');

    cy.step('Every seeded remake is listed with its project and creator');
    cy.expectTableRows(MOCK_DATA.remakes.length);
    cy.contains('tr', remake.description)
      .should('contain', project.title)
      .and('contain', creator.displayName);

    cy.step('The project link opens the remakes on the project');
    cy.contains('tr', remake.description).contains('a', project.title).click();
    cy.location('pathname').should('eq', `/library/${project.slug}`);
    cy.location('hash').should('eq', '#remakes');
    cy.get('[data-cy=remakes-count]').contains('1 remake');
  });
});
