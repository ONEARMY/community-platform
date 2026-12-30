import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const question = MOCK_DATA.questions[0];
const questionCategory = MOCK_DATA.categories[0];
const newCategory = 'Repairs';

const moveQuestionTo = (category: string) => {
  cy.visit(`/questions/${question.slug}/edit`);
  cy.selectCard(category, '[data-cy=category-select]');
  cy.get('[data-cy=submit]').click();
  cy.openToastLink('View question');
  cy.contains(category);
};

describe('[Admin - Content - Categories]', () => {
  it('[Admin can manage categories]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/categories');
    cy.contains('h1', 'Categories');

    cy.step('Admin cannot add a category without a type');
    cy.contains('button', 'New category').click();
    cy.typeInDialog('Name', newCategory);
    cy.saveDialog();
    cy.expectFormError('Choose a type for this category.');

    cy.step('Admin can add a category once it has a type');
    cy.selectDialogOption('Type', 'Questions');
    cy.saveDialog();
    cy.expectToast('Category created');
    cy.contains('tr', newCategory).should('contain', 'Questions');

    cy.step('Admin cannot delete the category while a question uses it');
    moveQuestionTo(newCategory);
    cy.visit('/admin/categories');
    cy.expectDeleteBlocked(
      newCategory,
      'Used by 1 question. Move it to another category before deleting it.',
    );

    cy.step('Admin can delete the category after moving the question');
    moveQuestionTo(questionCategory.name);
    cy.visit('/admin/categories');
    cy.adminAction('Delete', newCategory);
    cy.confirmDialog();
    cy.expectToast('Category deleted');
    cy.contains('tr', newCategory).should('not.exist');
  });
});
