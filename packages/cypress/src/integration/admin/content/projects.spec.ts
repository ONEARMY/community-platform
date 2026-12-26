import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const project = MOCK_DATA.projects[0];
const projectNeedingImprovements = MOCK_DATA.projects.find(
  ({ moderation }) => moderation === 'improvements-needed',
)!;

describe('[Admin - Content - Projects]', () => {
  it('[Admin reviews the projects overview]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/projects');
    cy.contains('h1', 'Projects');

    cy.step('Admin learns that projects can be checked here, but not accepted');
    cy.contains("You can't accept them here yet, so ask a developer.");

    cy.step('Every seeded project is listed');
    cy.contains(`Total: ${MOCK_DATA.projects.length}`);
    cy.expectTableRows(MOCK_DATA.projects.length);

    cy.step('Each project shows its moderation status');
    cy.expectModerationStatus(project.title, 'Accepted');
    cy.expectModerationStatus(projectNeedingImprovements.title, 'Improvements needed');

    cy.step('The status filter shows projects in that status');
    cy.selectOption('Status', 'Improvements needed');
    cy.contains('tr', projectNeedingImprovements.title);
    cy.contains('tr', project.title).should('not.exist');
    cy.selectOption('Status', 'All');

    cy.step('The title opens the project');
    cy.contains('a', project.title).click();
    cy.location('pathname').should('eq', `/library/${project.slug}`);
    cy.contains('h1', project.title);
  });
});
