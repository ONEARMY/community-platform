import { MOCK_DATA } from '../../data';
import {
  type Category,
  fillStep,
  selectCategory,
  selectDifficultLevel,
  selectTimeDuration,
} from '../../utils/projectForm';
import { generateAlphaNumeric, getTenantUser } from '../../utils/TestUtils';

import type { DifficultyLevel } from 'oa-shared';

let randomId;
const admin = getTenantUser(MOCK_DATA.users.admin);
const author = getTenantUser(MOCK_DATA.users.event_reader);
const creator = getTenantUser(MOCK_DATA.users.howto_creator);
const deletableProject = MOCK_DATA.projects.find(({ slug }) => slug === 'a-project-test-11');
const editableProject = MOCK_DATA.projects.find(({ slug }) => slug === 'press-wall-tiles');

describe('[Library.Edit]', () => {
  beforeEach(() => {
    cy.visit('/library');
    randomId = generateAlphaNumeric(8).toLowerCase();
  });

  it('[By Admin]', () => {
    const { slug } = editableProject;
    const adminEdit = 'Edited by admin';

    cy.step('Project is not authored by the admin');
    cy.signIn(admin.email, admin.password);
    cy.visit(`/library/${slug}`);
    cy.get('[data-cy=Username]').should('contain', creator.username);
    cy.get('[data-cy=Username]').should('not.contain', admin.username);

    cy.step("Admin can see the edit button on another user's project");
    cy.get('[data-cy=edit]').should('be.visible');

    cy.step('Admin can access the edit page');
    cy.get('[data-cy=edit]').click();
    cy.url().should('include', `/library/${slug}/edit`);

    cy.step('Admin can edit the project description');
    cy.get('[data-cy=intro-description]', { timeout: 20000 }).should('be.visible');
    cy.get('[data-cy=intro-description]').clear().type(adminEdit).blur({ force: true });

    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=submit]').click();

    cy.step('Admin edit is saved and visible');
    cy.openToastLink('View project');
    cy.url().should('include', `/library/${slug}`);
    cy.contains(adminEdit);
  });

  it('[Create and edit project with images and files]', () => {
    const title = `${randomId} Project with files`;
    const slug = `${randomId}-project-with-files`;
    const updatedDescription = 'Updated with new images and files';
    const stepDescription = 'Description for the step. This description should be between the minimum and maximum description length';
    const stepImage = ['src/fixtures/images/howto-step-pic1.jpg'];

    cy.signIn(creator.email, creator.password);

    cy.step('Create a project');
    cy.visit('/library/create');
    cy.fillIntroTitle(title);
    cy.get('[data-cy=intro-description]').type('Project with images and downloadable files');
    selectCategory('Moulds' as Category);
    selectTimeDuration('1-2 weeks');
    selectDifficultLevel('Medium' as DifficultyLevel);

    cy.step('Upload cover image');
    cy.get('[data-cy="image-input"]').find('input[type="file"]').selectFile('src/fixtures/images/howto-intro.jpg', { force: true });
    cy.get('[data-cy="image-input"]').parent().find('[data-cy=delete-image]').should('exist');

    cy.step('Upload a file');
    cy.get('[id=file-input]').selectFile('src/fixtures/files/Example.pdf', { force: true });
    cy.get('[data-cy=remove-file]').should('exist');

    fillStep(1, 'First step', stepDescription, stepImage);
    fillStep(2, 'Second step', stepDescription, stepImage);
    fillStep(3, 'Third step', stepDescription, [], 'https://www.youtube.com/watch?v=Os7dREQ00l4');

    cy.step('Wait for every step image to register before publishing');
    cy.get('[data-cy=step_0]').find('[data-cy=delete-image]').should('exist');
    cy.get('[data-cy=step_1]').find('[data-cy=delete-image]').should('exist');

    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=submit]').click();
    cy.openToastLink('View project');
    cy.url().should('include', `/library/${slug}`);
    cy.get('[data-cy=downloadButton]').should('be.visible');

    cy.step('Edit the project');
    cy.get('[data-cy=edit]').click();
    cy.get('[data-cy=intro-description]').clear().type(updatedDescription);

    cy.step('Replace cover image');
    cy.get('[data-cy="image-input"]').parent().find('[data-cy=delete-image]').click({ force: true });
    cy.get('[data-cy="image-input"]').find('input[type="file"]').selectFile('src/fixtures/images/howto-step-pic2.jpg', { force: true });
    cy.get('[data-cy="image-input"]').parent().find('[data-cy=delete-image]').should('exist');

    cy.step('Replace step image');
    cy.get('[data-cy=step_0]').within(() => {
      cy.get('[data-cy=delete-image]').first().click({ force: true });
      cy.get('[data-cy=new-image-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic2.jpg', { force: true });
      cy.get('[data-cy=delete-image]').should('exist');
    });

    cy.step('Replace file');
    cy.get('[data-cy=remove-file]').click();
    cy.get('[id=file-input]').selectFile('src/fixtures/files/Example.pdf', { force: true });
    cy.get('[data-cy=remove-file]').should('exist');

    cy.get('[data-cy=submit]').click();
    cy.openToastLink('View project');
    cy.url().should('include', `/library/${slug}`);
    cy.contains(updatedDescription);
    cy.get('[data-cy=downloadButton]').should('be.visible');
  });

  it('[Author deletes their project]', () => {
    const { slug, title } = deletableProject;
    const searchUrl = '/library?q=project+test+1';

    cy.signIn(author.email, author.password);

    cy.step('It is in the list and on their profile');
    cy.visit(searchUrl);
    cy.contains('3 items');
    cy.contains('a', title);
    cy.visit(`/u/${author.username}`);
    cy.contains('[data-testid=library-contributions]', title);

    cy.step('Delete asks for confirmation and can be cancelled');
    cy.visit(`/library/${slug}`);
    cy.get('[data-cy=edit]').click();
    cy.clickDelete('Project');
    cy.contains("Delete this project? This can't be undone.");
    cy.cancelConfirmModal();
    cy.location('pathname').should('eq', `/library/${slug}/edit`);

    cy.step('Author confirms and goes back to the list');
    cy.clickDelete('Project');
    cy.confirmDialog();
    cy.expectToast('Project deleted.');
    cy.location('pathname').should('eq', '/library');

    cy.step('It is gone from the list');
    cy.visit(searchUrl);
    cy.contains('2 items');
    cy.contains('a', title).should('not.exist');

    cy.step('It is gone from their profile');
    cy.visit(`/u/${author.username}`);
    cy.contains('[data-cy=userDisplayName]', author.username);
    cy.contains(title).should('not.exist');
  });
});
