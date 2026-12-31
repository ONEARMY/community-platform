import { MOCK_DATA } from '../../data';
import { generateAlphaNumeric, getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const author = getTenantUser(MOCK_DATA.users.event_reader);
const deletableResearch = MOCK_DATA.research.find(({ slug }) => slug === 'a-research-test-11');
const editableResearch = MOCK_DATA.research.find(({ slug }) => slug === 'melting-points-of-mixed-plastic');
const researchWithUpdates = MOCK_DATA.research.find(({ slug }) => slug === 'qwerty');
const researcher = getTenantUser(MOCK_DATA.users.research_creator);

describe('[Research.Edit]', () => {
  beforeEach(() => {
    cy.visit('/research');
  });

  const editResearchUrl = '/research/create-research-article-test/edit';

  it('[By Anonymous]', () => {
    cy.step('Prevent anonymous access to edit research article');
    cy.visit(editResearchUrl);
    cy.url().should('contain', '/sign-in');
  });

  it('[Author reorders the updates in one article and deletes another]', () => {
    const { slug, title } = deletableResearch;
    const searchUrl = `/research?q=${author.username}`;

    cy.signIn(author.email, author.password);

    cy.step('Author changes the order of the updates');
    cy.visit(`/research/${researchWithUpdates.slug}/edit`);
    cy.expectResearchUpdateOrder(['qwerty 1', 'qwerty 2', 'qwerty 3', 'qwerty 4']);
    cy.moveResearchUpdateUp('qwerty 3');
    cy.moveResearchUpdateDown('qwerty 1');
    cy.expectResearchUpdateOrder(['qwerty 3', 'qwerty 1', 'qwerty 2', 'qwerty 4']);
    cy.get('[data-cy=save-update-order]').click();
    cy.expectToast('Update order saved.');

    cy.step('The research page shows the new order');
    cy.visit(`/research/${researchWithUpdates.slug}`);
    cy.expectPublishedResearchUpdateOrder(['qwerty 3', 'qwerty 1', 'qwerty 2', 'qwerty 4']);

    cy.step('Another of their articles is in the list and on their profile');
    cy.visit(searchUrl);
    cy.contains('3 items');
    cy.contains('a', title);
    cy.visit(`/u/${author.username}`);
    cy.contains('[data-testid=research-contributions]', title);

    cy.step('Delete asks for confirmation and can be cancelled');
    cy.visit(`/research/${slug}`);
    cy.get('[data-cy=edit]').click();
    cy.clickDelete('Research');
    cy.contains("Delete this research? This can't be undone.");
    cy.cancelConfirmModal();
    cy.location('pathname').should('eq', `/research/${slug}/edit`);

    cy.step('Author confirms and goes back to the list');
    cy.clickDelete('Research');
    cy.confirmDialog();
    cy.expectToast('Research deleted.');
    cy.location('pathname').should('eq', '/research');

    cy.step('It is gone from the list');
    cy.visit(searchUrl);
    cy.contains('2 items');
    cy.contains('a', title).should('not.exist');

    cy.step('It is gone from their profile');
    cy.visit(`/u/${author.username}`);
    cy.contains('[data-cy=userDisplayName]', author.username);
    cy.contains(title).should('not.exist');
  });

  it('[By Admin]', () => {
    const { slug } = editableResearch;
    const adminEdit = 'Edited by admin';

    cy.step('Research is not authored by the admin');
    cy.signIn(admin.email, admin.password);
    cy.visit(`/research/${slug}`);
    cy.get('[data-cy=Username]').should('contain', researcher.username);
    cy.get('[data-cy=Username]').should('not.contain', admin.username);

    cy.step("Admin can see the edit button on another user's research");
    cy.get('[data-cy=edit]').should('be.visible');

    cy.step('Admin can access the edit page');
    cy.get('[data-cy=edit]').click();
    cy.url().should('include', `/research/${slug}/edit`);

    cy.step('Admin can edit the research description');
    cy.get('[data-cy=intro-description]', { timeout: 20000 }).should('be.visible');
    cy.get('[data-cy=intro-description]').clear().type(adminEdit).blur();

    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=submit]').click();

    cy.step('Admin edit is saved and visible');
    cy.openToastLink('View research');
    cy.url().should('include', `/research/${slug}`);
    cy.contains(adminEdit);
  });

  it('[Author replaces images and files in their research and update]', () => {
    const randomId = generateAlphaNumeric(8).toLowerCase();
    const researchSlug = editableResearch.slug;
    const updatedResearchDescription = 'Updated description after image change';
    const updateTitle = `${randomId} Initial update`;
    const updatedTitle = `${randomId} Updated update`;
    const updateDescription = 'Initial update description';
    const updatedDescription = 'Updated description with new media';

    cy.signIn(researcher.email, researcher.password);

    cy.step('Edit research and replace cover image');
    cy.visit(`/research/${researchSlug}`);
    cy.get('[data-cy=edit]').click();
    cy.get('[data-cy=intro-description]').clear().type(updatedResearchDescription).blur();
    cy.get('[data-cy=delete-image]').click({ force: true });
    cy.get('[data-cy=image-input]').find(':file').selectFile('src/fixtures/images/howto-step-pic2.jpg', { force: true });
    cy.get('[data-cy=delete-image]').should('exist');

    cy.get('[data-cy=submit]').click();
    cy.openToastLink('View research');
    cy.location('pathname').should('eq', `/research/${researchSlug}`);
    cy.contains(updatedResearchDescription);

    cy.step('Create update with image and file');
    cy.get('[data-cy=addResearchUpdateButton]').should('exist').click();
    cy.contains('New update');
    cy.get('[data-cy=intro-title]').should('be.visible');
    cy.fillIntroTitle(updateTitle);
    cy.get('[data-cy=intro-description]').clear().type(updateDescription).blur();

    cy.step('Add images to update');
    cy.get('[data-cy=new-image-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.get('[data-cy=delete-image]').should('exist');

    cy.step('Add file to update');
    cy.get('[id=file-input]').selectFile('src/fixtures/files/Example.pdf', { force: true });
    cy.get('[data-cy=remove-file]').should('exist');

    cy.get('[data-cy=submit]').click();
    cy.openToastLink('View research update');

    cy.url().should('include', `${researchSlug}#update_`);

    cy.step('Edit update and replace media');
    cy.get('[data-cy=edit-update]').should('be.visible').click();
    cy.contains('Edit your update');
    cy.get('[data-cy=intro-title]').should('be.visible');
    cy.fillIntroTitle(updatedTitle);
    cy.get('[data-cy=intro-description]').clear().type(updatedDescription).blur();

    cy.step('Replace image');
    cy.get('[data-cy=image-upload-0]').find('[data-cy=delete-image]').click({ force: true });
    cy.get('[data-cy=new-image-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic2.jpg', { force: true });
    cy.get('[data-cy=image-upload-0]').find('[data-cy=delete-image]').should('exist');

    cy.step('Replace file');
    cy.get('[data-cy=remove-file]').click();
    cy.get('[id=file-input]').selectFile('src/fixtures/files/Example.pdf', { force: true });
    cy.get('[data-cy=remove-file]').should('exist');

    cy.get('[data-cy=submit]').click();

    cy.openToastLink('View research update');

    cy.url().should('include', `${researchSlug}#update_`);
    cy.contains(updatedTitle);
    cy.contains(updatedDescription);
    cy.get('[data-cy=downloadButton]').should('be.visible');
  });
});
