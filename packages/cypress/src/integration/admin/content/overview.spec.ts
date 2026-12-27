import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const publishedProjects = MOCK_DATA.projects.filter(({ deleted }) => !deleted);
const projectsToModerate = publishedProjects.filter(
  ({ moderation }) => moderation === 'awaiting-moderation',
);

describe('[Admin - Content - Overview]', () => {
  it('[Admin finds their way around the content]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin');

    cy.step('Content opens on its overview');
    cy.contains('nav a:visible', 'Content').click();
    cy.location('pathname').should('eq', '/admin/content');
    cy.contains('h1', 'Content');

    cy.step('Projects shows how many are published and waiting for moderation');
    cy.expectIndexCard('Projects', `${publishedProjects.length} published`);
    cy.expectIndexCard('Projects', `${projectsToModerate.length} to moderate`);

    cy.step('Categories and tags have their own group');
    cy.contains('section', "How it's sorted").should('contain', 'Categories').and('contain', 'Tags');

    cy.step('A card opens its page');
    cy.openIndexCard('Projects');
    cy.location('pathname').should('eq', '/admin/projects');
    cy.contains('h1', 'Projects');

    cy.step('The section name in the breadcrumb leads back');
    cy.contains('[aria-label=breadcrumb] a', 'Content').click();
    cy.location('pathname').should('eq', '/admin/content');
    cy.contains('h1', 'Content');
  });
});
