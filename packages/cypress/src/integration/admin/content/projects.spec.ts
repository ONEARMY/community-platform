import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const project = MOCK_DATA.projects[0];
const projectNeedingImprovements = MOCK_DATA.projects.find(
  ({ moderation }) => moderation === 'improvements-needed',
)!;
const deletedProject = MOCK_DATA.projects.find(({ deleted }) => deleted)!;
const publishedCount = MOCK_DATA.projects.filter(({ deleted }) => !deleted).length;

describe('[Admin - Content - Projects]', () => {
  it('[Admin reviews the projects overview]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/projects');
    cy.contains('h1', 'Projects');

    cy.step('Admin learns that projects can be checked here, but not accepted');
    cy.contains("You can't accept them here yet, so ask a developer.");

    cy.step('Only published projects are listed at first');
    cy.contains('State: Published');
    cy.contains(`${publishedCount} of ${MOCK_DATA.projects.length}`);
    cy.expectTableRows(publishedCount);
    cy.contains('tr', deletedProject.title).should('not.exist');

    cy.step('Each project shows its moderation status');
    cy.expectModerationStatus(project.title, 'Accepted');
    cy.expectModerationStatus(projectNeedingImprovements.title, 'Improvements needed');

    cy.step('The moderation filter shows projects in that status');
    cy.contains('button', 'Filter').click();
    cy.selectOption('Moderation', 'Improvements needed');
    cy.location('search').should('eq', '?status=improvements-needed');
    cy.contains('tr', projectNeedingImprovements.title);
    cy.contains('tr', project.title).should('not.exist');

    cy.step('Removing the state chip shows deleted projects too');
    cy.contains('button', 'Reset to default').click();
    cy.location('search').should('eq', '');
    cy.get('body').type('{esc}');
    cy.get('[aria-label="Remove State: Published"]').click();
    cy.location('search').should('eq', '?state=all');
    cy.expectTableRows(MOCK_DATA.projects.length);
    cy.contains('tr', deletedProject.title).should('contain', 'Deleted');
    cy.visit('/admin/projects');

    cy.step('The title opens the project');
    cy.contains('a', project.title).click();
    cy.location('pathname').should('eq', `/library/${project.slug}`);
    cy.contains('h1', project.title);
  });
});
