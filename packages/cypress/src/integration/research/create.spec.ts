import { MOCK_DATA } from '../../data';
import { generateAlphaNumeric, getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

describe('[Research.Create]', () => {
  beforeEach(() => {
    cy.visit('/research');
  });

  afterEach(() => {
    cy.task('setCreateResearchRoles', null);
  });

  it('[By Authenticated]', () => {
    const randomId = generateAlphaNumeric(4).toLowerCase();
    const initialTitle = `${randomId} Initial title`;
    const initialSlug = `${randomId}-initial-title`;
    const title = `${randomId} Published title`;
    const slug = `${randomId}-published-title`;
    const description = 'How we sort and shred plastic in a small workspace.';

    const updateTitle = `${randomId} First update`;
    const updateDescription = 'This is the description for the update.';
    const updateVideoUrl = 'http://youtube.com/watch?v=sbcWY7t-JX8';
    const subscriber = getTenantUser(MOCK_DATA.users.subscriber);
    const researchURL = `/research/${slug}`;

    cy.signIn(subscriber.email, subscriber.password);

    cy.step("Can't add research with an incomplete profile");
    cy.visit('/research');
    cy.get('[data-cy=create-research]').should('not.exist');
    cy.get('[data-cy=complete-profile-research]').should('be.visible');
    cy.visit('/research/create');
    cy.get('[data-cy=incomplete-profile-message]')
      .should('be.visible')
      .and('contain', 'Complete your profile to add your research');
    cy.url().should('not.contain', '/forbidden');

    cy.step("Can't publish research without the role by going around the form");
    cy.task('setCreateResearchRoles', ['admin', 'research_creator']);
    cy.request({
      method: 'POST',
      url: '/api/research',
      form: true,
      body: { title, description, isDraft: true },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 403);
    cy.visit('/research/create');
    cy.url().should('contain', '/forbidden');
    cy.task('setCreateResearchRoles', null);

    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.step('Create the research article');
    cy.visit('/research');
    cy.get('[data-cy=loader]').should('not.exist');
    cy.get('[data-cy=create]:visible').click();

    cy.step('Warn if title is identical to an existing one');
    cy.contains('Start your research');

    cy.step('Cannot be published when empty');
    cy.get('[data-cy=submit]').should('be.visible').click();
    cy.get('[data-cy=errors-container]').should('be.visible');

    cy.step('Warn if title not long enough');
    cy.get('[data-cy=intro-title').clear().type('Q').blur({ force: true });
    cy.contains('Should be more than 5 characters');

    cy.step('Enter research article details');
    cy.get('[data-cy=intro-title').clear().type(initialTitle).blur();

    cy.step('Cannot be published without description');

    cy.get('[data-cy=intro-description]').type(description).blur();

    cy.get('[data-cy=draft]').click();
    cy.visitToastLink('View draft');

    cy.get('[data-cy=draft-tag]').should('be.visible');
    cy.get('[data-cy=follow-button]').first().should('contain', 'Following');

    cy.step('Drafted Research should not appear on users profile');
    cy.visit('/u/' + admin.displayName);
    cy.get('[data-testid="research-contributions"]').should('not.exist');

    cy.visit(`/research/${initialSlug}`);
    cy.get('[data-cy=edit]').click();
    cy.get('[data-cy=intro-title').clear().type(title).blur();

    cy.step('Add image');
    cy.get('[data-cy=image-input]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.get('[data-cy=delete-image]').should('exist');

    cy.step('New collaborators can be assigned to research');
    cy.selectTag(subscriber.username, '[data-cy=UserNameSelect]');

    cy.selectCard('Machines', '[data-cy=category-select]');

    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=submit]').click();
    cy.openToastLink('View research');

    cy.url().should('include', researchURL);
    cy.visit(researchURL);

    cy.step('Research article displays correctly');
    cy.contains(title);
    cy.contains(description);
    cy.contains(admin.username);

    cy.step('Can access the research with the previous slug');
    cy.visit(`/research/${initialSlug}`);
    cy.contains(title);

    cy.step('Published Research should appear on users profile');
    cy.visit('/u/' + admin.displayName);
    cy.get('[data-testid="research-contributions"]').within(() => {
      cy.contains(title);
      cy.get(`[data-cy="UserDocumentItem: coverImage for ${title}"]`);
    });

    cy.step('New collaborators can add update');
    cy.logout();
    cy.signIn(subscriber.email, subscriber.password);
    cy.visit(`/research/${slug}`);
    cy.get('[data-cy=follow-button]').first().should('contain', 'Following');
    cy.visit(`/research/${slug}/new-update`);
    cy.contains('New update');

    cy.step('Cannot be published when empty');
    cy.get('label[for=files]').should('exist');
    cy.get('[data-cy=submit]').should('be.visible').click();
    cy.get('[data-cy=errors-container]').should('be.visible');

    cy.step('Enter update details');
    cy.get('[data-cy=intro-title]').should('be.visible').clear().type(updateTitle).blur({ force: true });

    cy.get('[data-cy=intro-description]').clear().type(updateDescription).blur({ force: true });

    cy.get('[data-cy=videoUrl]').clear().type(updateVideoUrl).blur({ force: true });

    cy.step('Add file to update');
    cy.get('[id=file-input]').selectFile('src/fixtures/files/Example.pdf', {
      force: true,
    });
    cy.get('[data-cy=remove-file]').should('exist');

    cy.step('Published when fields are populated correctly');
    cy.get('[data-cy=submit]').click();

    cy.openToastLink('View research update');

    cy.contains(updateTitle).should('be.visible');
    cy.contains(updateDescription).should('be.visible');

    cy.step('Uploaded file is available for download');
    cy.get('[data-cy=downloadButton]').should('be.visible');
    cy.get('[data-cy="HideDiscussionContainer:button"]').last().click();
    cy.get('[data-cy="CollapsableCommentSection"]')
      .last()
      .within(() => {
        cy.get('[data-cy=follow-button]').should('contain', 'Following');
      });

    cy.step('Collaborator is subscribed to research and research update discussion');
    cy.logout();
    cy.signIn(subscriber.email, subscriber.password);
    cy.visit(researchURL);
    cy.get('[data-cy=follow-button]').first().should('contain', 'Following');
    cy.get('[data-cy="HideDiscussionContainer:button"]').last().click();
    cy.get('[data-cy=follow-button]').first().should('contain', 'Following');
    cy.step('Notification generated for update');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.expectNewNotification({
      content: updateTitle,
      path: `${researchURL}#update_`,
      title,
      username: subscriber.username,
    });
  });

  it('[By Anonymous]', () => {
    cy.step('Ask users to login before creating a research item');
    cy.visit('/research');
    cy.get('[data-cy=create]').should('not.exist');
    cy.get('[data-cy=sign-up]').should('be.visible');

    cy.visit('/research/create');
    cy.url().should('contain', '/sign-in');
  });
});
