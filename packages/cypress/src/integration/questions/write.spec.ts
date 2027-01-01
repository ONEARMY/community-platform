import { users } from 'oa-shared/mocks/data';
import { MOCK_DATA } from '../../data';
import { generateAlphaNumeric, getTenantUser } from '../../utils/TestUtils';

let initialRandomId;

const authorPerAttempt = [users.member_two, users.howto_creator, users.research_creator];

describe('[Question]', () => {
  const demoAdmin = getTenantUser(users.admin);
  beforeEach(() => {
    initialRandomId = generateAlphaNumeric(8).toLowerCase();
  });

  describe('[Create a question]', () => {
    it('[By Authenticated]', () => {
      const initialTitle = initialRandomId + ' Health cost of plastic?';
      const initialExpectedSlug = initialRandomId + '-health-cost-of-plastic';
      const initialQuestionDescription =
        "Hello! I'm wondering how people feel about the health concerns about working with melting plastic and being in environments with microplastics. I have been working with recycling plastic (hdpe) for two years now, shredding and injection molding and haven't had any bad consequences yet. But with the low knowledge around micro plastics and its effects on the human body, and many concerns and hypotheses I have been a bit concerned lately.So I would like to ask the people in this community how you are feeling about it, and if you have experienced any issues with the microplastics or gases yet, if so how long have you been working with it? And what extra steps do you take to be protected from it? I use a gas mask with dust filters";
      const category = 'Moulds';
      // const tag1 = 'product'
      // const tag2 = 'workshop'
      const updatedRandomId = generateAlphaNumeric(8).toLowerCase();
      const updatedTitle = updatedRandomId + ' Real health cost of plastic?';
      const updatedExpectedSlug = updatedRandomId + '-real-health-cost-of-plastic';
      const updatedQuestionDescription = `${initialQuestionDescription} and super awesome goggles`;

      const user = getTenantUser(authorPerAttempt[Cypress.currentRetry]);
      cy.signIn(user.email, user.password);

      cy.step('Can start a question');
      cy.visit('/questions');
      cy.get('[data-cy=complete-profile-question]').should('not.exist');
      cy.get('[data-cy=create-question]:visible').click();

      cy.get('[data-cy=field-title]', { timeout: 20000 });

      cy.step('Cannot be published when empty');
      cy.get('[data-cy=submit]').click();
      cy.get('[data-cy=errors-container]');

      cy.step('Add image');
      cy.get('[data-cy=new-image-upload]').find(':file').selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });

      cy.step('Add title field');
      cy.get('[data-cy=field-title]').clear().type(initialTitle).blur({ force: true });

      cy.step('Add title description');
      cy.get('[data-cy=field-description]').type(initialQuestionDescription, {
        delay: 5,
      });

      cy.get('[data-cy=draft]').click();
      cy.visitToastLink('View draft');

      cy.url().should('include', `/questions/${initialExpectedSlug}`);

      cy.step('Can get to drafts');
      cy.visit('/questions');
      cy.contains(initialTitle).should('not.exist');
      cy.get('[data-cy=my-drafts]:visible').click();
      cy.contains(initialTitle).click();

      cy.step('Shows draft question');
      cy.get('[data-cy=draft-tag]').should('be.visible');
      cy.contains(initialQuestionDescription);
      cy.get('[data-cy=edit]').click();

      cy.step('Add category');
      cy.selectCard(category, '[data-cy=category-select]');

      // Bug: Tags missing in test suite setup
      //
      // cy.step('Add tags')
      // cy.selectTag(tag1, '[data-cy="tag-select"]')
      // cy.selectTag(tag2, '[data-cy="tag-select"]')

      cy.step('Submit question');
      cy.get('[data-cy=submit]').click();
      cy.openToastLink('View question');

      cy.url().should('include', `/questions/${initialExpectedSlug}`);

      cy.step('All question fields visible');
      cy.contains(initialTitle);
      cy.contains(initialQuestionDescription);
      cy.contains(category);

      cy.step('All ready for a discussion');
      cy.get('[data-cy=DiscussionTitle]').contains('Start the discussion');
      cy.get('[data-cy=follow-button]').first().should('contain', 'Following comments');

      cy.step('Edit question');
      cy.get('[data-cy=edit]').click().url().should('include', `/questions/${initialExpectedSlug}/edit`);

      cy.step('Add title description');
      cy.get('[data-cy=field-description]').clear().type(updatedQuestionDescription, { delay: 5 });

      cy.step('Updated question details shown');
      cy.get('[data-cy=submit]').click();
      cy.openToastLink('View question');
      cy.url().should('include', `/questions/${initialExpectedSlug}`);
      cy.contains(updatedQuestionDescription);

      cy.step('Updating the title changes the slug');
      cy.get('[data-cy=edit]').click();
      cy.get('[data-cy=field-title]').clear().type(updatedTitle).blur();
      cy.get('[data-cy=submit]').click();
      cy.openToastLink('View question');
      cy.url().should('include', `/questions/${updatedExpectedSlug}`);
      cy.contains(updatedTitle);

      cy.step('Can access the question with the previous slug');
      cy.visit(`/questions/${initialExpectedSlug}`);
      cy.contains(updatedTitle);

      cy.step('All updated fields visible on list');
      cy.visit('/questions');
      cy.contains(updatedTitle);
      cy.contains(category);
    });

    it('[By Anonymous]', () => {
      cy.step('Ask users to login before creating a question');
      cy.visit('/questions');
      cy.get('[data-cy=create-question]').should('not.exist');
      cy.get('[data-cy=sign-up]').should('be.visible');

      cy.visit('/questions/create');
      cy.url().should('contain', '/sign-in?returnUrl=%2Fquestions%2Fcreate');
    });

    it('[By Incomplete Profile User]', () => {
      const user = getTenantUser(users.new_member);
      cy.signIn(user.email, user.password);

      cy.step("Can't add question with an incomplete profile");
      cy.visit('/questions');
      cy.get('[data-cy=create-question]').should('not.exist');
      cy.get('[data-cy=complete-profile-question]').should('be.visible');

      cy.visit('/questions/create');
      cy.get('[data-cy=incomplete-profile-message]').should('be.visible');
      cy.get('[data-cy=field-title]').should('not.exist');
    });

    it('[By Admin]', () => {
      const question = MOCK_DATA.questions[0];

      cy.signIn(demoAdmin.email, demoAdmin.password);

      cy.step('Question is not authored by the admin');
      cy.visit(`/questions/${question.slug}`);
      cy.get('[data-cy=Username]').should('not.contain', 'demo_admin');

      cy.step("Admin can see the edit button on another user's question");
      cy.get('[data-cy=edit]').should('be.visible');

      cy.step('Admin can access the edit page');
      cy.get('[data-cy=edit]').click();
      cy.url().should('include', `/questions/${question.slug}/edit`);

      cy.step('Admin can edit the question description');
      cy.get('[data-cy=field-description]').should('be.visible');

      const adminEdit = ' [edited by admin]';
      cy.get('[data-cy=field-description]').type(adminEdit, { delay: 5 });
      cy.get('[data-cy=submit]').click();

      cy.step('Updated content is visible');
      cy.url().should('include', `/questions/${question.slug}`);
      cy.contains(adminEdit);

      cy.step('Moderator logs in and opens the same question');
      cy.logout();
      const moderator = getTenantUser(users.moderator);
      cy.signIn(moderator.email, moderator.password);
      cy.visit("/questions/" + question.slug);
      cy.get('[data-cy=Username]').should('not.contain', moderator.username);

      cy.step('Moderator can edit the question');
      cy.get('[data-cy=edit]').should('be.visible').click();
      cy.url().should('include', "/questions/" + question.slug + "/edit");
      const moderatorEdit = ' [edited by moderator]';
      cy.get('[data-cy=field-description]').should('be.visible').type(moderatorEdit, { delay: 5 });
      cy.get('[data-cy=submit]').click();

      cy.step('Moderator sees their change');
      cy.url().should('include', "/questions/" + question.slug);
      cy.contains(moderatorEdit);
    });
  });

  describe('[Delete a question]', () => {
    it('[By Author]', () => {
      const title = generateAlphaNumeric(8).toLowerCase() + ' Deletable question?';
      const expectedSlug = title.replace(/\s/g, '-').replace(/\?/g, '');
      const description = 'This question will be deleted shortly after creation.';

      cy.visit('/questions');
      const user = getTenantUser(users.member_one);
      cy.signIn(user.email, user.password);

      cy.step('Create a question to delete');
      cy.visit('/questions/create');
      cy.get('[data-cy=field-title]', { timeout: 20000 });
      cy.get('[data-cy=field-title]').clear().type(title).blur({ force: true });
      cy.get('[data-cy=field-description]').type(description, { delay: 5 });
      cy.selectCard('Moulds', '[data-cy=category-select]');
      cy.get('[data-cy=submit]').click();
      cy.openToastLink('View question');
      cy.url().should('include', '/questions/');

      cy.step('Navigate to edit page');
      cy.get('[data-cy=edit]').click();

      cy.step('Click delete button');
      cy.get('[data-cy=delete]').click();

      cy.step('Confirm deletion');
      cy.get('[data-cy="Confirm.modal: Confirm"]').click();

      cy.step('Redirected to questions listing');
      cy.url().should('include', '/questions');
      cy.contains(title).should('not.exist');
    });
  });
});
