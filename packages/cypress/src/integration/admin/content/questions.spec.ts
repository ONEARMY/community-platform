import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const question = MOCK_DATA.questions.find(({ slug }) => slug === 'question-for-admin-to-delete')!;

describe('[Admin - Content - Questions]', () => {
  it('[Admin can manage questions]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/questions');
    cy.contains('h1', 'Questions');

    cy.step('Question title links to the question page');
    cy.contains('a', question.title).click();
    cy.location('pathname').should('eq', `/questions/${question.slug}`);
    cy.go('back');

    cy.step('Question author name opens their panel');
    cy.contains('tr', question.title).find('button[aria-haspopup=dialog]').first().click();
    cy.contains('[data-slot=sheet-content] a', 'See live profile');
    cy.closeDialog();

    cy.step('Edit links to the question edit page');
    cy.adminAction('Edit', question.title);
    cy.location('pathname').should('eq', `/questions/${question.slug}/edit`);
    cy.contains('Edit your question to the community');
    cy.go('back');

    cy.step('Delete asks for confirmation and can be cancelled');
    cy.adminAction('Delete', question.title);
    cy.contains(`Are you sure you want to delete "${question.title}"? This cannot be undone.`);
    cy.cancelConfirmModal();

    cy.step('Admin can delete a question');
    cy.adminAction('Delete', question.title);
    cy.confirmDialog();
    cy.expectToast('Question deleted');
  });
});
