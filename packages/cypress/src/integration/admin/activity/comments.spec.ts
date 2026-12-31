import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const member = getTenantUser(MOCK_DATA.users.howto_creator);
const question = MOCK_DATA.questions[2];
const news = MOCK_DATA.news[1];

describe('[Admin - Activity - Comments]', () => {
  it('[Admin edits and deletes comments, and the live pages follow]', () => {
    const questionComment = 'Call me on 07700 900123 to talk shredders.';
    const fixedQuestionComment = 'Send me a message to talk shredders.';
    const newsComment = 'Great news, congratulations to the team!';
    const newsReply = 'Looking forward to seeing the next one.';

    cy.step('A member comments on a question');
    cy.signIn(member.email, member.password);
    cy.visit(`/questions/${question.slug}`);
    cy.addComment(questionComment);

    cy.step('The member comments on a news post and replies to their comment');
    cy.visit(`/news/${news.slug}`);
    cy.addComment(newsComment);
    cy.addReply(newsReply);

    cy.step('Admin sees the comments with their type and commenter');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/comments');
    cy.contains('h1', 'Comments');
    cy.contains('tr', questionComment).should('contain', 'Question');
    cy.contains('tr', newsComment).should('contain', 'News');
    cy.contains('tr', newsReply).should('contain', 'News (reply)');
    cy.step('Admin opens the commenter, edits their name and stays on the page');
    const newName = `${member.displayName} edited`;
    cy.openUserPanel(questionComment, member.displayName);
    cy.contains('[data-slot=sheet-content]', member.email);
    cy.contains('[data-slot=sheet-content] button', 'Edit').click();
    cy.typeInDialog('Display name', newName);
    cy.saveDialog();
    cy.expectToast('Profile saved');
    cy.contains('[data-slot=sheet-content] [role=tab]', 'Overview');
    cy.contains('[data-slot=sheet-content]', newName);

    cy.step("Admin sees the commenter's comments in their activity");
    cy.contains('[data-slot=sheet-content] [role=tab]', 'Activity').click();
    cy.contains('[data-slot=sheet-content] li', questionComment);
    cy.contains('[data-slot=sheet-content] li', newsComment);
    cy.contains('[data-slot=sheet-content] li', newsReply);
    cy.closeDialog();
    cy.contains('tr', questionComment).contains(newName);
    cy.location('pathname').should('eq', '/admin/comments');

    cy.step('Admin edits a comment');
    cy.adminRowAction('Edit', questionComment);
    cy.typeInDialog('Edit comment', fixedQuestionComment);
    cy.saveDialog();
    cy.contains('tr', fixedQuestionComment);
    cy.contains('tr', questionComment).should('not.exist');

    cy.step('The row links to the edited comment, highlighted on the question');
    cy.contains('tr', fixedQuestionComment).contains('a', fixedQuestionComment).click();
    cy.location('pathname').should('eq', `/questions/${question.slug}`);
    cy.get('[data-cy=highlighted-comment]').should('contain', fixedQuestionComment);

    cy.step('Admin deletes a comment with no replies');
    cy.visit('/admin/comments');
    cy.adminRowAction('Delete', fixedQuestionComment);
    cy.confirmDialog();
    cy.expectToast('Comment deleted');
    cy.contains('tr', fixedQuestionComment).should('not.exist');

    cy.step('The deleted comment still shows under Deleted');
    cy.contains('button', 'State Published').click();
    cy.contains('label', 'Deleted').click();
    cy.location('search').should('eq', '?state=all');
    cy.get('body').type('{esc}');
    cy.contains('tr', fixedQuestionComment).should('contain', 'Deleted');
    cy.expectRowActionsDisabled(fixedQuestionComment);

    cy.step('The deleted comment is gone from the question');
    cy.logout();
    cy.visit(`/questions/${question.slug}`);
    cy.contains(question.title);
    cy.contains(fixedQuestionComment).should('not.exist');

    cy.step('Admin deletes a comment that has a reply');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/comments');
    cy.adminRowAction('Delete', newsComment);
    cy.confirmDialog();
    cy.expectToast('Comment deleted');
    cy.contains('tr', newsComment).should('not.exist');
    cy.visit('/admin/comments?state=deleted');
    cy.contains('tr', newsComment).should('contain', 'Deleted');
    cy.expectRowActionsDisabled(newsComment);

    cy.step('The news post marks the comment as deleted and keeps the reply');
    cy.logout();
    cy.visit(`/news/${news.slug}`);
    cy.get('[data-cy=deletedComment]').should('contain', '[The original comment was deleted]');
    cy.contains(newsComment).should('not.exist');
    cy.get('[data-cy=show-replies]').first().click();
    cy.contains('[data-cy=ReplyItem]', newsReply);

    cy.step('Deleted comments stay in the activity, labelled and with no link');
    cy.logout();
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/comments');
    cy.openUserPanel(newsReply, newName);
    cy.contains('[data-slot=sheet-content] [role=tab]', 'Activity').click();
    cy.contains('[data-slot=sheet-content] li', fixedQuestionComment)
      .should('contain', 'Deleted')
      .find('a')
      .should('not.exist');
    cy.contains('[data-slot=sheet-content] li a', newsReply);
  });
});
