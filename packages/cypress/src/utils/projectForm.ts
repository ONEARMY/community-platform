import type { DifficultyLevel } from 'oa-shared';

export type Category = 'brainstorm' | 'exhibition' | 'product';
export type Duration = '<1 week' | '1-2 weeks' | '3-4 weeks';

export const selectCategory = (category: Category) => {
  cy.selectCard(category, '[data-cy=category-select]');
};
export const selectTimeDuration = (duration: Duration) => {
  cy.selectOption(duration, '[data-cy=time-select]');
};
export const selectDifficultLevel = (difficultLevel: DifficultyLevel) => {
  cy.selectOption(difficultLevel, '[data-cy=difficulty-select]');
};

export const checkWhitespaceTrim = (element: string) => {
  cy.step(`Check whitespace trim for [${element}]`);
  cy.get(`[data-cy=${element}]`).clear().invoke('val', '  Test for trailing whitespace  ').blur();

  cy.get(`[data-cy=${element}]`).should('have.value', 'Test for trailing whitespace');
  cy.get(`[data-cy=${element}]`).clear();
};

export const fillStep = (stepNumber: number, title: string, description: string, images: string[], videoUrl?: string) => {
  cy.step(`Filling step ${stepNumber}`);
  cy.get(`[data-cy=step_${stepNumber - 1}]`).should('be.visible');
  cy.get(`[data-cy=step_${stepNumber - 1}]`).within(($step) => {
    checkWhitespaceTrim('step-title');

    cy.get('[data-cy=step-title]').clear().invoke('val', title).blur({ force: true });

    cy.get('[data-cy=step-title]').should('have.value', title);

    checkWhitespaceTrim('step-description');

    cy.get('[data-cy=step-description]').clear().invoke('val', description).blur({ force: true });

    cy.get('[data-cy=step-description]').should('have.value', description);

    if (videoUrl) {
      cy.step('Adding Video Url');
      cy.get('[data-cy=step-videoUrl]').clear().type(videoUrl);
    } else {
      cy.step('Uploading pics');
      const hasExistingPics = Cypress.$($step).find('[data-cy=delete-step-img]').length > 0;
      if (hasExistingPics) {
        cy.wrap($step)
          .find('[data-cy=delete-image]')
          .each(($deleteButton) => {
            cy.wrap($deleteButton).click();
          });
      }

      images.forEach((image, index) => {
        cy.get(`[data-cy=new-image-upload]`).find(':file').selectFile(image, { force: true });
      });
    }
  });
};

export const deleteStep = (stepNumber: number) => {
  const stepIndex = stepNumber - 1;
  cy.step(`Deleting step [${stepNumber}]`);
  cy.get(`[data-cy=step_${stepIndex}]:visible`, { timeout: 20000 }).find('[data-cy=delete-step]').click();
  cy.get('[data-cy=confirm]').click();
};
