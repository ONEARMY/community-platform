import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const betaTester = getTenantUser(MOCK_DATA.users['beta-tester']);
const subscriber = getTenantUser(MOCK_DATA.users.subscriber);

describe('[Academy Beta]', () => {
  it('[Restricts access to beta testers and lets admins edit content]', () => {
    const title = 'Native Academy Foundation';
    const slug = 'native-academy-foundation';
    const subpageTitle = 'Working with plastic';
    const subpageSlug = 'working-with-plastic';
    const subpageBody = 'How to sort and clean plastic.';
    const firstBody = 'A first version of the page.';
    const body = 'Welcome to the new native Academy experience.';

    cy.step('Logged-out visitors see a page not found message');
    cy.visit('/academy-v2', { failOnStatusCode: false });
    cy.contains("We couldn't find that page.");

    cy.step('Non-beta members cannot see the link or open the page directly');
    cy.signIn(subscriber.email, subscriber.password);
    cy.visit('/');
    cy.get('[data-cy=page-link]').contains('Academy (Beta)').should('not.exist');
    cy.visit('/academy-v2', { failOnStatusCode: false });
    cy.contains("We couldn't find that page.");
    cy.logout();

    cy.step('Admins can open the Academy editor and save a draft');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/academy');
    cy.contains('h1', 'Academy pages');
    cy.contains('No pages yet. Add the first one!');
    cy.contains('button', 'Add page').click();
    cy.expectToast('Draft added');
    cy.get('#academy-title').clear().type(title);
    cy.get('.ProseMirror').click().type(`{selectAll}{del}${firstBody}`);
    cy.get('[data-cy=draft]').click();
    cy.expectToast('Draft saved.');
    cy.contains('Only admins can see this page.');

    cy.step('Beta testers cannot see a draft');
    cy.logout();
    cy.signIn(betaTester.email, betaTester.password);
    cy.visit('/academy-v2');
    cy.contains('No Academy content yet');
    cy.visit(`/academy-v2/${slug}`, { failOnStatusCode: false });
    cy.contains("We couldn't find that page.");
    cy.logout();

    cy.step('Admins can edit the draft and publish it');
    cy.signIn(admin.email, admin.password);
    cy.visit(`/academy-v2/${slug}`);
    cy.get('[data-cy=draft-tag]').should('contain.text', 'Draft');
    cy.visit('/admin/academy');
    cy.get('#academy-title').should('have.value', title);
    cy.get('.ProseMirror').should('contain.text', firstBody);
    cy.get('.ProseMirror').click().type(`{selectAll}{del}${body}`);

    cy.step('Admins can add a table and change its rows');
    cy.get('[aria-label="Insert table"]').click();
    cy.focused().type('Plastic');
    cy.get('[aria-label="Edit table"]').click();
    cy.contains('[role=menuitem]', 'Add row below').click();
    cy.get('.ProseMirror tr').should('have.length', 4);
    cy.get('[role=menu]').should('not.exist');
    cy.get('.ProseMirror').should('have.focus').type(' type');
    cy.contains('button', 'Publish').click();
    cy.expectToast('Page published');
    cy.get('[data-cy=draft]').should('not.exist');

    cy.reload();
    cy.get('html[data-hydrated]');
    cy.get('#academy-title').should('have.value', title);
    cy.get('.ProseMirror').should('contain.text', body);

    cy.step('Admins can publish a subpage');
    cy.academyPageAction(title, 'Add subpage');
    cy.expectToast('Draft added');
    cy.get('#academy-title').type(subpageTitle);
    cy.get('.ProseMirror').click().type(subpageBody);
    cy.contains('button', 'Publish').click();
    cy.expectToast('Page published');

    cy.step('Admins can open the published Academy page');
    cy.visit('/academy-v2');
    cy.get('[data-cy=academy-title]').should('contain.text', title);
    cy.get('[data-cy=academy-content]').should('contain.text', body);
    cy.get('footer').should('be.visible');
    cy.logout();

    cy.step('Beta testers see the nav link and can view the saved Academy content');
    cy.signIn(betaTester.email, betaTester.password);
    cy.visit('/');
    cy.get('[data-cy=page-link]:visible').contains('Academy (Beta)').click();
    cy.location('pathname').should('eq', '/academy-v2');
    cy.get('[data-cy=academy-title]').should('contain.text', title);
    cy.get('[data-cy=academy-content]').should('contain.text', body);
    cy.get('[data-cy=academy-content] tr').should('have.length', 4);
    cy.contains('[data-cy=academy-content] th', 'Plastic type').should('be.visible');
    cy.get('[data-cy=academy-nav]').contains('a', title).should('have.attr', 'aria-current', 'page');
    cy.get('footer').should('be.visible');

    cy.step('Beta testers can close and open a section without leaving the page');
    cy.get('[data-cy=academy-nav-expand]').click();
    cy.get('[data-cy=academy-nav]').contains(subpageTitle).should('not.exist');
    cy.get('[data-cy=academy-nav-expand]').click();
    cy.get('[data-cy=academy-nav]').contains('a', subpageTitle).should('be.visible');
    cy.location('pathname').should('eq', '/academy-v2');

    cy.step('Beta testers can go to the next page and back');
    cy.contains('[data-cy=academy-next]', subpageTitle).click();
    cy.location('pathname').should('eq', `/academy-v2/${subpageSlug}`);
    cy.get('[data-cy=academy-title]').should('contain.text', subpageTitle);
    cy.get('[data-cy=academy-content]').should('contain.text', subpageBody);
    cy.get('[data-cy=academy-next]').should('not.exist');
    cy.contains('[data-cy=academy-previous]', title).click();
    cy.location('pathname').should('eq', `/academy-v2/${slug}`);

    cy.step('On a phone, the menu stays open until they pick a page without subpages');
    cy.viewport(375, 812);
    cy.get('[data-cy=academy-nav-toggle]').click();
    cy.get('[role=dialog]').contains('a', title).click();
    cy.get('[role=dialog]').contains('a', subpageTitle).click();
    cy.get('[role=dialog]').should('not.exist');
    cy.location('pathname').should('eq', `/academy-v2/${subpageSlug}`);
    cy.viewport(1000, 1000);
    cy.logout();

    cy.step('Admins cannot save over changes made since they opened the page');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/academy');
    cy.get('#academy-title').should('have.value', title);
    cy.intercept('PUT', '/api/admin/academy/*', (req) => {
      req.body.modifiedAt = '2020-01-01T00:00:00+00:00';
    }).as('staleSave');
    cy.get('#academy-menu-title').type('Start here');
    cy.contains('button', 'Publish changes').click();
    cy.wait('@staleSave');
    cy.expectToast(
      'This page changed after you opened it. Copy your changes, then refresh the page',
    );
    cy.get('#academy-menu-title').should('have.value', 'Start here');
    cy.logout();

    cy.step('Admins can unpublish the page');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/academy');
    cy.get('[data-cy=unpublish]').click();
    cy.contains(`Unpublish ${title}?`);
    cy.get('[data-cy="Confirm.modal: Confirm"]').click();
    cy.expectToast('Page unpublished. Only admins can see it now.');
    cy.get('[data-cy=draft]').should('be.visible');
    cy.logout();

    cy.step('Beta testers can no longer read it');
    cy.signIn(betaTester.email, betaTester.password);
    cy.visit(`/academy-v2/${slug}`, { failOnStatusCode: false });
    cy.contains("We couldn't find that page.");
  });

  it('[Admin can arrange the menu and delete pages]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/academy');

    cy.step('Admin can add pages to the menu');
    cy.contains('button', 'Add page').click();
    cy.expectToast('Draft added');
    cy.get('#academy-title').type('Plastic');
    cy.get('[data-cy=draft]').click();
    cy.expectToast('Draft saved.');
    cy.academyPageAction('Plastic', 'Add subpage');
    cy.expectToast('Draft added');
    cy.contains('Academy › Plastic');
    cy.get('#academy-title').type('Sorting');
    cy.get('[data-cy=draft]').click();
    cy.expectToast('Draft saved.');

    cy.step('Admin can move a page and undo it');
    cy.academyPageAction('Sorting', 'Move up a level');
    cy.expectToast('Sorting moved up a level.');
    cy.get('[data-cy=academy-trail]').should('have.text', 'Academy');
    cy.contains('[data-cy=toast-action-button]', 'Undo').click();
    cy.contains('Academy › Plastic');

    cy.step('Admin can take a page out of the menu and add it back');
    cy.academyPageAction('Sorting', 'Take out of the menu');
    cy.contains('Academy › Not in the menu');
    cy.academyPageAction('Sorting', 'Add to the menu');
    cy.expectToast('Sorting added to the end of the menu.');

    cy.step('Moves are still there after a refresh');
    cy.reload();
    cy.get('html[data-hydrated]');
    cy.get('[data-cy=academy-menu-row]').last().should('contain.text', 'Sorting');

    cy.step('Delete asks for confirmation and says what happens to subpages');
    cy.academyPageAction('Sorting', 'Move down a level');
    cy.expectToast('Sorting moved down a level.');
    cy.academyPageAction('Plastic', 'Delete page');
    cy.contains('Delete Plastic?');
    cy.contains('Its subpage, Sorting, moves up a level.');
    cy.get('[data-cy="Confirm.modal: Confirm"]').click();
    cy.expectToast('Plastic deleted.');
    cy.contains('[data-cy=academy-menu-row]', 'Plastic').should('not.exist');
    cy.contains('[data-cy=academy-menu-row]', 'Sorting').should('be.visible');
  });
});
