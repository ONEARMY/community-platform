import { users } from 'oa-shared/mocks/data';

import { MOCK_DATA } from '../../data';
import { generateAlphaNumeric, getTenantUser } from '../../utils/TestUtils';

describe('[News.Write]', () => {
  it('Create and update', () => {
    const initialRandomId = generateAlphaNumeric(8).toLowerCase();

    const initialTitle = `${initialRandomId} Amazing new thing`;
    const initialExpectedSlug = `/news/${initialRandomId}-amazing-new-thing`;
    const initialNewsBodyOne = 'Yo.';
    const initialNewsBodyTwo = 'HiHi!';
    const initialNewsBodyThree = `We did good. ${initialRandomId}`;
    const category = 'Moulds';
    const tag1 = 'product';
    const tag2 = 'workshop';
    const updatedTitle = `Still an amazing thing ${initialRandomId}`;
    const updatedExpectedSlug = `news/still-an-amazing-thing-${initialRandomId}`;
    const updatedNewsBody = 'PLUS sparkles!';
    const pollTitle = 'What do you prefer?';
    const pollOption1 = 'This one!';
    const pollOption2 = 'No, that one!';
    const pollOption3 = 'Both are great.';
    const updatedPollTitle = 'Which one is best?';

    const user = getTenantUser(users.admin);
    const keenReader = getTenantUser(users.linked_supporter);
    const quietReader = getTenantUser(users.subscriber);

    cy.step('A reader asks for every news email');
    cy.signIn(keenReader.email, keenReader.password);
    cy.visit('/settings/notifications');
    cy.expectNewsFrequency('Big updates');
    cy.chooseNewsFrequency('All updates');
    cy.expectNewsFrequency('All updates');
    cy.get('[data-cy=save-notifications-preferences]').click();
    cy.expectToast("Preferences saved. We'll email you based on these.");

    cy.step('Another reader turns news emails off');
    cy.logout();
    cy.signIn(quietReader.email, quietReader.password);
    cy.visit('/settings/notifications');
    cy.expectNotificationOn('News updates');
    cy.toggleNotification('News updates');
    cy.expectNotificationOff('News updates');
    cy.get('[data-cy=save-notifications-preferences]').click();
    cy.expectToast("Preferences saved. We'll email you based on these.");
    cy.logout();

    cy.visit('/news');
    cy.signIn(user.email, user.password);

    cy.step('Create a news item');
    cy.visit('/news/create');
    cy.get('[data-cy=field-title]', { timeout: 20000 });
    cy.get('[data-cy=field-title]').clear().type(initialTitle).blur({ force: true });

    cy.step('Can add draft news');
    cy.get('[data-cy=draft]').click();
    cy.expectToast('Draft saved.');
    cy.visitToastLink('View draft');
    cy.url().should('include', initialExpectedSlug);

    cy.step('Can get to drafts');
    cy.visit('/news');
    cy.contains(initialTitle).should('not.exist');
    cy.get('[data-cy=my-drafts]').first().click({ force: true });
    cy.contains(initialTitle).click();

    cy.step('Shows draft news');
    cy.get('[data-cy=draft-tag]').should('be.visible');
    cy.contains(initialTitle);

    cy.step('No notification generated yet for draft');
    cy.expectNoNewNotification();

    cy.step('Can update and publish news');
    cy.get('[data-cy=edit]').click();
    cy.get('[data-cy=heroImage-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.get('[data-cy=field-title]').clear().type(initialTitle).blur({ force: true });

    cy.addToRichTextField(initialNewsBodyOne);
    cy.addToRichTextField(initialNewsBodyTwo);
    cy.addToRichTextField(initialNewsBodyThree);

    cy.selectCard(category, '[data-cy=category-select]');
    cy.selectTag(tag1, '[data-cy="tag-select"]');
    cy.selectTag(tag2, '[data-cy="tag-select"]');

    cy.step('Can add a poll');
    cy.get('[data-cy=add-news]').click();
    cy.get('[data-cy=field-poll-title]').type(pollTitle).blur({ force: true });
    cy.get('[data-cy=field-poll-option-0]').type(pollOption1).blur({ force: true });
    cy.get('[data-cy=field-poll-option-1]').type(pollOption2).blur({ force: true });
    cy.get('[data-cy=field-poll-option-2]').type(pollOption3).blur({ force: true });

    cy.step('Can check who gets what');
    cy.contains('button', 'Who gets what').click();
    cy.get('[data-slot=dialog-content] table').should('be.visible');
    cy.focused().should('contain', 'Close').type('{esc}');
    cy.get('[data-slot=dialog-content]').should('not.exist');

    cy.step('Cannot publish without choosing how big the update is');
    cy.get('[data-cy=existingHeroImage]').should('exist');
    cy.get('[data-cy=submit]').click();
    cy.get('[data-cy=errors-container]').should('contain', 'Choose how big this update is.');
    cy.contains('button', 'Big update').click();
    cy.get('[data-cy=news-reach-count]').contains(/This email goes to [\d,]+ (person|people)\./);

    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=submit]').click();
    cy.expectToast('News published');
    cy.openToastLink('View news');
    cy.url().should('include', initialExpectedSlug);

    cy.step('Only the reader who wants news emails gets one');
    cy.expectEmail(keenReader.email, initialTitle, initialNewsBodyThree);
    cy.expectNoEmail(quietReader.email, initialNewsBodyThree);

    cy.step('All news fields shown');
    cy.visit('/news');
    cy.get('[data-cy=news-list-item-summary]').first().contains(initialNewsBodyOne);
    cy.get('[data-cy=news-list-item]').contains(initialTitle).click();

    cy.contains(initialTitle);
    cy.contains(initialNewsBodyOne);
    cy.contains(initialNewsBodyTwo);
    cy.contains(initialNewsBodyThree);
    cy.contains(category);
    cy.contains(tag1);
    cy.contains(tag2);
    // contains images

    cy.step('Can vote on the poll');
    cy.contains(pollTitle);
    cy.contains(pollOption2);
    cy.contains(pollOption3);
    cy.get('[data-cy=poll-option-0]').should('contain', pollOption1).click();
    cy.get('[data-cy=submit-vote]').click();
    cy.contains('100%');
    cy.contains('1 vote');

    cy.step('All ready for a discussion');
    cy.get('[data-cy=DiscussionTitle]').contains('Start the discussion');
    cy.get('[data-cy=follow-button]').contains('Following comments');

    cy.step('Notification generated for update');
    cy.waitForUnreadNotification();
    cy.reload();
    cy.expectNewNotification({
      path: initialExpectedSlug,
      title: initialTitle,
    });

    cy.step('Marking all as read moves it out of the unread list');
    cy.markAllNotificationsRead();
    cy.expectNoUnreadNotifications();
    cy.showAllNotifications();
    cy.expectNotificationInList(initialTitle);

    cy.step('Nothing is unread after a reload');
    cy.reload();
    cy.expectNoNewNotification();

    cy.step('Edit fields');
    cy.get('[data-cy=edit]').click();
    cy.url().should('include', `${initialExpectedSlug}/edit`);

    cy.get('[data-cy=field-title]').clear().type(updatedTitle).blur();
    cy.get('[data-cy="field-body"] .ProseMirror').type('{selectAll}{del}');

    cy.addToRichTextField(updatedNewsBody);
    cy.addToRichTextField(initialNewsBodyOne);
    cy.addToRichTextField(initialNewsBodyTwo);
    cy.addToRichTextField(initialNewsBodyThree);

    cy.step('Replace hero image');
    cy.get('[data-cy=existingHeroImage]').should('exist');
    cy.get('[data-cy=existingHeroImage]').find('[data-cy=delete-image]').click({ force: true });
    cy.get('[data-cy=heroImage-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic2.jpg', { force: true });
    cy.get('[data-cy=delete-image]').should('exist');

    cy.step('Change the poll');
    cy.get('[data-cy=field-poll-title]').clear().type(updatedPollTitle).blur({ force: true });

    cy.step('Cannot change who gets it after publishing');
    cy.contains('button', 'Members only').should('be.disabled');
    cy.contains('button', 'Big update').should('be.disabled').and('have.attr', 'aria-pressed', 'true');

    cy.step('Updated news details shown');
    cy.get('[data-cy=existingHeroImage]').should('exist');
    cy.get('[data-cy=submit]').click();
    cy.expectToast('News published');
    cy.openToastLink('View news');
    cy.url().should('include', updatedExpectedSlug);
    cy.contains(updatedNewsBody);

    cy.contains(updatedTitle);
    cy.contains(updatedNewsBody);
    cy.contains(initialNewsBodyOne);
    cy.contains(initialNewsBodyTwo);
    cy.contains(initialNewsBodyThree);
    cy.get('[data-cy=follow-button]').first().should('contain', 'Following comments');

    cy.step('Changing the poll keeps its votes');
    cy.contains(updatedPollTitle);
    cy.contains('1 vote');

    cy.step('Can access the news with the previous slug');
    cy.visit(initialExpectedSlug);
    cy.contains(updatedTitle);

    cy.step('All updated fields visible on list');
    cy.visit('/news');
    cy.contains(updatedNewsBody);
    cy.contains(updatedTitle);
  });

  it('Create only for badgers', () => {
    const initialRandomId = generateAlphaNumeric(5).toLowerCase();
    const title = `Important update for PRO: ${initialRandomId}`;
    const path = `/news/important-update-for-pro-${initialRandomId}`;
    const content = 'PRO Badger update';

    cy.step('A member without a badge has logged in before');
    const user = getTenantUser(users.new_member);
    cy.signIn(user.email, user.password);

    cy.step('Create a news item');
    cy.logout();
    const creator = getTenantUser(users.admin);

    cy.signIn(creator.email, creator.password);
    cy.visit('/news/create');
    cy.get('[data-cy=field-title]', { timeout: 20000 });
    cy.get('[data-cy=field-title]').clear().type(title).blur({ force: true });
    cy.get('[data-cy=heroImage-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.addToRichTextField(content);
    cy.contains('button', 'Members only').click();
    cy.contains('label', 'Supporter').click();
    cy.contains('label', 'PRO').find('[role=checkbox]').should('have.attr', 'aria-checked', 'true');
    cy.contains('button', 'Big update').click();

    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=existingHeroImage]').should('exist');
    cy.get('[data-cy=submit]').click();
    cy.expectToast('News published');
    cy.openToastLink('View news');
    cy.url().should('include', path);

    cy.step("Shows it's for PRO badgers only");
    cy.get('[data-cy=profileBadge]').contains('PRO');

    cy.step('For creator, notification generated for update');
    cy.waitForUnreadNotification();
    cy.reload();
    cy.expectNewNotification({
      path,
      title,
    });

    cy.step('Not visible to logged out users');
    cy.logout();
    cy.reload();
    cy.url().should('include', `/sign-in?returnUrl=%2Fnews%2Fimportant-update-for-pro-${initialRandomId}`);

    cy.step('Not visible on the list view');
    cy.visit('/news');
    cy.contains(title).should('not.exist');

    cy.step("Logged in user (who is not an admin) can't view item");
    cy.signIn(user.email, user.password);
    cy.visit(path);
    cy.reload();
    cy.url().should('include', `news`);
    cy.url().should('not.include', path);

    cy.step('For user, no notification generated for update');
    cy.expectNoNewNotification();
  });

  it('[By Anonymous]', () => {
    cy.step('Ask users to login before creating a news');
    cy.visit('/news');
    cy.get('[data-cy=create-news]').should('not.exist');

    cy.visit('/news/create');
    cy.url().should('contain', '/sign-in?returnUrl=%2Fnews%2Fcreate');
  });

  it('[By Admin]', () => {
    const newsItem = MOCK_DATA.news[1];
    const adminEdit = 'Edited by admin';
    const admin = getTenantUser(users.admin);

    cy.signIn(admin.email, admin.password);

    cy.step('Visit a seeded news item, which is authored by another user');
    cy.visit(`/news/${newsItem.slug}`);
    cy.contains(newsItem.title!);

    cy.step("Admin can see the edit button on another user's news");
    cy.get('[data-cy=edit]').should('be.visible');

    cy.step('Admin can access the edit page');
    cy.get('[data-cy=edit]').click();
    cy.url().should('include', `/news/${newsItem.slug}/edit`);

    cy.step('Admin can edit the news body');
    cy.get('[data-cy=field-title]', { timeout: 20000 }).should('be.visible');
    cy.addToRichTextField(adminEdit);

    cy.step('Add the hero image required to publish');
    cy.get('[data-cy=heroImage-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.get('[data-cy=existingHeroImage]').should('exist');

    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=submit]').click();

    cy.step('Admin edit is saved and visible');
    cy.expectToast('News published');
    cy.openToastLink('View news');
    cy.url().should('include', `/news/${newsItem.slug}`);
    cy.contains(adminEdit);
  });
});

describe('[Delete a news item]', () => {
  it('[By Author]', () => {
    const title = `${generateAlphaNumeric(8).toLowerCase()} Deletable news`;
    const expectedSlug = title.replace(/\s/g, '-');

    cy.visit('/news');
    const user = getTenantUser(users.admin);
    cy.signIn(user.email, user.password);

    cy.step('Create a news item to delete');
    cy.visit('/news/create');
    cy.get('[data-cy=field-title]', { timeout: 20000 });
    cy.get('[data-cy=field-title]').clear().type(title).blur({ force: true });
    cy.get('[data-cy=heroImage-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.addToRichTextField('This news will be deleted.');
    cy.contains('button', 'No email').click();
    cy.get('[data-cy=existingHeroImage]').should('exist');
    cy.get('[data-cy=submit]').click();
    cy.expectToast('News published');
    cy.openToastLink('View news');
    cy.url().should('include', '/news/');

    cy.step('Navigate to edit page');
    cy.get('[data-cy=edit]').click();
    cy.url().should('include', '/edit');

    cy.step('Click delete button');
    cy.get('[data-cy=delete]').click();

    cy.step('Confirm deletion');
    cy.get('[data-cy="Confirm.modal: Confirm"]').click();

    cy.step('Redirected to news listing');
    cy.url().should('include', '/news');
    cy.contains(title).should('not.exist');
  });
});
