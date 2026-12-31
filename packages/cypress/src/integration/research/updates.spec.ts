import { MOCK_DATA } from '../../data';
import { generateAlphaNumeric, getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const researcher = getTenantUser(MOCK_DATA.users.research_creator);

describe('[Research.Updates]', () => {
  beforeEach(() => {
    cy.visit('/research');
  });

  it('[Author drafts an update, publishes it and hears about comments]', () => {
    const randomId = generateAlphaNumeric(8).toLowerCase();
    const updateTitle = `${randomId} Create a research update`;
    const updateDescription = 'This is the description for the update.';
    const updateVideoUrl = 'http://youtube.com/watch?v=sbcWY7t-JX8';
    const researchItem = {
      category: 'Machines',
      description: 'After creating, the research will be deleted.',
      title: `${randomId} Create research article test`,
      slug: `${randomId}-create-research-article-test`,
    };
    const finalUpdateTitle = `Publish title: ${randomId}`;
    const firstCommenter = getTenantUser(MOCK_DATA.users.howto_creator);
    const secondCommenter = getTenantUser(MOCK_DATA.users.member_two);
    const firstComment = `Which plastic did you melt first? ${randomId}`;
    const secondComment = `Does the colour change the melting point? ${randomId}`;
    const researchURL = `/research/${researchItem.slug}`;
    cy.get('[data-cy="sign-up"]');
    cy.signIn(researcher.email, researcher.password);

    cy.step('Create the research article');
    cy.visit('/research');
    cy.get('[data-cy=loader]').should('not.exist');
    cy.get('a[href="/research/create"]').should('be.visible');
    cy.get('[data-cy=create]:visible').click();
    cy.url().should('include', '/research/create');

    cy.step('Enter research article details');
    cy.get('[data-cy=intro-title').clear().type(researchItem.title).blur();
    cy.get('[data-cy=intro-description]').clear().type(researchItem.description);
    cy.selectCard(researchItem.category, '[data-cy=category-select]');
    cy.get('[data-cy=image-input]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.get('[data-cy=delete-image]').should('exist');
    cy.get('[data-cy=submit]').click();
    cy.openToastLink('View research');

    cy.get('[data-cy=follow-button]', { timeout: 20000 }).should('contain', 'Following');
    cy.contains(researchItem.title);

    cy.step('Users can follow for research updates (for later expectations)');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit(researchURL);
    cy.get('[data-cy=follow-button]').first().click();
    cy.clearNotifications();
    cy.logout();

    cy.step('Can start adding research update');

    cy.signIn(researcher.email, researcher.password);
    cy.visit(researchURL);
    cy.get('[data-cy=addResearchUpdateButton]').click();
    cy.fillIntroTitle(updateTitle);

    cy.get('[data-cy=intro-description]').wait(0).focus().clear().type(updateDescription).blur();

    cy.get('[data-cy=videoUrl]').clear().type(updateVideoUrl).blur();

    cy.step('Add file to draft update');
    cy.get('[id=file-input]').selectFile('src/fixtures/files/Example.pdf', {
      force: true,
    });
    cy.get('[data-cy=remove-file]').should('exist');

    cy.step('Save as Draft');
    cy.get('[data-cy=draft]').click();

    cy.visitToastLink('View draft');

    cy.step('Can see Draft after refresh');
    cy.contains(updateTitle);
    cy.get('[data-cy=DraftUpdateLabel]').should('be.visible');

    cy.step('Draft not visible to others');
    cy.logout();
    cy.visit(researchURL);
    cy.get(updateTitle).should('not.exist');
    cy.get('[data-cy=DraftUpdateLabel]').should('not.exist');

    cy.step("Draft hasn't generated notifications");
    cy.signIn(admin.email, admin.password);
    cy.expectNoNewNotification();
    cy.logout();

    cy.step('Draft updates can be published');
    cy.signIn(researcher.email, researcher.password);
    cy.visit(researchURL);
    cy.get('[data-cy=edit-update]').should('be.visible').click();
    cy.contains('Edit your update');
    cy.get('[data-cy=intro-title]').should('be.visible');
    cy.fillIntroTitle(finalUpdateTitle);
    cy.get('[data-cy=submit]').click();
    cy.openToastLink('View research update');
    cy.contains(finalUpdateTitle);
    cy.get('[data-cy=DraftUpdateLabel]').should('not.exist');

    cy.step('Uploaded file is available for download');
    cy.get('[data-cy=downloadButton]').should('be.visible');

    cy.step('All ready for a discussion');
    cy.get('[data-cy="HideDiscussionContainer:button"]').click();
    cy.get('[data-cy=DiscussionTitle]').contains('Start the discussion');
    cy.get('[data-cy=follow-button]').should('contain', 'Following');

    cy.step('Now published draft has generated notifications');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.expectNewNotification({
      content: finalUpdateTitle,
      path: `${researchURL}#update_`,
      title: researchItem.title,
      username: researcher.username,
    });

    cy.step('Author gets an email when a member comments on the update');
    cy.logout();
    cy.signIn(firstCommenter.email, firstCommenter.password);
    cy.visit(researchURL);
    cy.get('[data-cy="HideDiscussionContainer:button"]').click();
    cy.addComment(firstComment);
    cy.expectEmail(
      researcher.email,
      `${firstCommenter.displayName} commented on a research update · ${researchItem.title}`,
      firstComment,
    );

    cy.step('Author unfollows from the link in the email');
    cy.logout();
    cy.openEmailLink(researcher.email, firstComment, 'Unfollow');
    cy.location('pathname').should('eq', '/email-unfollow');
    cy.contains('button', 'Unfollow').click();
    cy.contains('You will no longer get notifications for this item.');

    cy.step('The next comment is emailed to the first commenter, but not to the author');
    cy.signIn(secondCommenter.email, secondCommenter.password);
    cy.visit(researchURL);
    cy.get('[data-cy="HideDiscussionContainer:button"]').click();
    cy.addComment(secondComment);
    cy.expectEmail(
      firstCommenter.email,
      `${secondCommenter.displayName} commented on a research update · ${researchItem.title}`,
      secondComment,
    );
    cy.expectNoEmail(researcher.email, secondComment);
  });
});
