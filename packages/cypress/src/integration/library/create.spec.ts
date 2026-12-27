import { faker } from '@faker-js/faker';
import { DifficultyLevelRecord } from 'oa-shared';

import { MOCK_DATA } from '../../data';
import {
  type Category,
  checkWhitespaceTrim,
  deleteStep,
  type Duration,
  fillStep,
  selectCategory,
  selectDifficultLevel,
  selectTimeDuration,
} from '../../utils/projectForm';
import { generateAlphaNumeric, getTenantUser } from '../../utils/TestUtils';

import type { DifficultyLevel } from 'oa-shared';

let randomId;
const creator = getTenantUser(MOCK_DATA.users.howto_creator);

describe('[Library.Create]', () => {
  beforeEach(() => {
    cy.visit('/library');
    randomId = generateAlphaNumeric(8).toLowerCase();
  });

  const expected = {
    _createdBy: creator.username,
    _deleted: false,
    category: 'Moulds',
    description: 'After creating, the project will be deleted',
    moderation: 'awaiting-moderation',
    difficulty_level: DifficultyLevelRecord.medium,
    time: '1-2 weeks',
    title: `Create a project test ${randomId}`,
    slug: `create-a-project-test-${randomId}`,
    previousSlugs: ['qwerty', `create-a-project-test-${randomId}`],
    fileLink: 'http://google.com/',
    files: [],
    total_downloads: 0,
    tags: {
      EOVeOZaKKw1UJkDIf3c3: true,
    },
    cover_image: {
      contentType: 'image/jpeg',
      name: 'howto-intro.jpg',
      size: 19897,
      type: 'image/jpeg',
    },
    steps: [
      {
        images: [
          {
            contentType: 'image/jpeg',
            name: 'howto-step-pic1.jpg',
            size: 19410,
            type: 'image/jpeg',
          },
          {
            contentType: 'image/jpeg',
            name: 'howto-step-pic2.jpg',
            size: 20009,
            type: 'image/jpeg',
          },
        ],
        text: 'Description for step 1. This description should be between the minimum and maximum description length',
        title: 'Step 1 is easy',
      },
      {
        text: faker.lorem.sentences(50).slice(0, 1000).trim(),
        title: 'A long title that is the total characters limit of',
        videoURL: 'https://www.youtube.com/watch?v=Os7dREQ00l4',
      },
      {
        images: [],
        text: 'Description for step 3. This description should be between the minimum and maximum description length',
        title: 'Step 3 is easy',
        videoURL: 'https://www.youtube.com/watch?v=Os7dREQ00l4',
      },
    ],
  };

  it('[By Authenticated]', () => {
    const { category, description, difficulty_level, fileLink, slug, steps, time, title, total_downloads } = expected;
    const imagePaths = ['src/fixtures/images/howto-step-pic1.jpg', 'src/fixtures/images/howto-step-pic2.jpg'];
    const categoryGuidanceMain = 'Cover image should show the fully built mould';

    cy.get('[data-cy="sign-up"]');
    cy.signIn(creator.email, creator.password);
    cy.get('[data-cy="MemberBadge-member"]').should('be.visible');
    cy.visit('/library');

    cy.step('Access the create project page');
    cy.get('a[href="/library/create"]').should('be.visible');
    cy.get('[data-cy=create-project]:visible').click();
    cy.contains('Add your project').should('be.visible');

    cy.step('Warn if title has less than minimum required characters');
    cy.fillIntroTitle('qwer');
    cy.contains(`Should be more than ${5} characters`).should('be.visible');

    cy.step('Cannot be published yet');
    cy.get('[data-cy=submit]').click();
    cy.get('[data-cy=errors-container]');

    cy.step('Warn if title is identical with the existing ones');
    cy.fillIntroTitle('Make glass-like beams');

    checkWhitespaceTrim('intro-description');
    cy.get('[data-cy=intro-description]').type(description);

    cy.get('[data-cy=draft]').click();

    cy.contains('Error: A project with this name already exists').should('be.visible');

    cy.step('A basic draft is created');
    cy.fillIntroTitle(`qwerty ${randomId}`);

    cy.get('[data-cy=draft]').click();
    cy.contains('Draft saved.').should('be.visible');
    cy.visitToastLink('View draft');

    const firstSlug = `/library/qwerty-${randomId}`;
    cy.url().should('include', firstSlug);
    cy.contains('Draft');

    cy.step("Drafted project should not appear on user's profile");
    cy.visit('/u/' + creator.displayName);
    cy.get('[data-testid="library-contributions"]').should('not.exist');

    cy.step('Back to completing the project');
    cy.visit(firstSlug);
    cy.get('[data-cy=edit]').click();
    checkWhitespaceTrim('intro-title');

    cy.step('Fill up the intro');
    cy.fillIntroTitle(title);
    cy.selectTag('howto_testing');

    cy.step('Select a category and see further guidance');
    cy.contains(categoryGuidanceMain).should('not.exist');
    selectCategory(category as Category);
    cy.contains(categoryGuidanceMain).should('be.visible');

    selectTimeDuration(time as Duration);
    selectDifficultLevel(difficulty_level as DifficultyLevel);

    cy.get('[data-cy=fileLink]').type(fileLink);
    cy.step('Upload a cover for the intro');
    cy.get('[data-cy="image-input"]').find('input[type="file"]').selectFile('src/fixtures/images/howto-intro.jpg', { force: true });
    cy.get('[data-cy="image-input"]').parent().find('[data-cy=delete-image]').should('exist');

    fillStep(1, steps[0].title, steps[0].text, imagePaths);
    fillStep(2, steps[2].title, steps[2].text, [], steps[2].videoURL);

    cy.step('Move step two down to step three');
    cy.get(`[data-cy=step_${1}]:visible`).find('[data-cy=move-step-down]').click();
    fillStep(2, steps[1].title, steps[1].text, [], steps[1].videoURL);

    cy.step('Add extra step');
    cy.get('[data-cy=add-step]').click();

    cy.step('Can remove extra steps');
    deleteStep(4);
    cy.screenClick();

    cy.step('A full draft was saved');
    cy.get('[data-cy=draft]').click();
    cy.get('[data-cy=errors-container]').should('not.exist');

    cy.visitToastLink('View draft');

    cy.step('A full draft can be submitted for review');
    cy.get('[data-cy=edit]').click();
    cy.get('[data-cy=errors-container]').should('not.exist');
    cy.get('[data-cy=submit]').click();

    cy.openToastLink('View project');
    cy.url().should('include', `/library/${slug}`);

    cy.step('Project was created correctly');
    cy.get('[data-cy=file-download-counter]').contains(total_downloads).should('be.visible');
    cy.get('[data-cy=project-title]').should('contain', title);
    cy.get('[data-cy=project-description]').should('contain', description);
    cy.get('[data-cy=category]').should('contain', category);
    cy.get('[data-cy=difficulty-level]').should('contain', difficulty_level);

    cy.get('[data-cy=follow-button]').first().should('contain', 'Following comments');

    steps.forEach((step, index) => {
      cy.get(`[data-cy=step_${index + 1}]`)
        .find('[data-cy=step-title]')
        .should('contain', step.title);
      cy.get(`[data-cy=step_${index + 1}]`)
        .find('[data-cy=step-text]')
        .should('contain', step.text);
    });

    cy.step('Can access the project with the previous slug');
    cy.visit(firstSlug);
    cy.contains(title);

    // Won't show on profile yet as project needs admin approval
    // cy.step('Published project should appear on users profile')
    // cy.visit('/u/' + creator.displayName)
    // cy.get('[data-cy="library-contributions"]').should('be.visible')
  });

  it('[By Anonymous]', () => {
    cy.step('Ask users to login before creating a project');
    cy.visit('/library');
    cy.get('[data-cy=create-project]').should('not.exist');
    cy.get('[data-cy=sign-up]').should('be.visible');

    cy.visit('/library/create');
    cy.url().should('contain', 'sign-in');
  });

  it('[By Incomplete Profile User]', () => {
    const user = getTenantUser(MOCK_DATA.users.new_member);
    cy.signIn(user.email, user.password);

    cy.step("Can't add to library");
    cy.visit('/library');
    cy.get('[data-cy=create-project]').should('not.exist');
    cy.get('[data-cy=complete-profile-project]').should('be.visible');

    cy.visit('/library/create');
    cy.get('[data-cy=incomplete-profile-message]').should('be.visible');
    cy.get('[data-cy=intro-title]').should('not.exist');
  });

  it('[Warning on leaving page]', () => {
    cy.signIn(creator.email, creator.password);
    cy.visit('/library');
    cy.get('[data-cy=loader]').should('not.exist');
    cy.step('Access the create project');
    cy.get('a[href="/library/create"]').should('be.visible');
    cy.get('[data-cy=create-project]:visible').click();
    cy.fillIntroTitle(expected.title);
    cy.get('[data-cy=page-link]:visible').contains('Projects').click();
    cy.get('[data-cy=page-link][href*="/library"]:visible').click();
    cy.get('[data-cy="Confirm.modal: Cancel"]').click();
    cy.url().should('match', /\/library\/create$/);

    cy.step('Clear title input');
    cy.get('[data-cy=intro-title]').clear().blur({ force: true });
    cy.get('[data-cy=page-link]:visible').contains('Projects').click();
    cy.get('[data-cy=page-link][href*="/library"]:visible').click();
    cy.url().should('match', /\/library?/);
  });
});
