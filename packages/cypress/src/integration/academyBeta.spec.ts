import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const betaTester = getTenantUser(MOCK_DATA.users['beta-tester']);
const subscriber = getTenantUser(MOCK_DATA.users.subscriber);

describe('[Academy Beta]', () => {
  it('[Restricts access to beta testers and lets admins edit content]', () => {
    const title = 'Native Academy Foundation';
    const body = 'Welcome to the new native Academy experience.';

    cy.step('Signed out visitors are redirected to sign in');
    cy.visit('/academy-v2');
    cy.location('pathname').should('eq', '/sign-in');
    cy.location('search').should('eq', '?returnUrl=%2Facademy-v2');

    cy.step('Non-beta members cannot see the link or open the page directly');
    cy.signIn(subscriber.email, subscriber.password);
    cy.visit('/');
    cy.get('[data-cy=page-link]').contains('Academy (Beta)').should('not.exist');
    cy.visit('/academy-v2');
    cy.location('pathname').should('eq', '/forbidden');
    cy.location('search').should('eq', '?page=academy');
    cy.contains('h1', "You can't open this page");
    cy.logout();

    cy.step('Admins can open the Academy editor, save content, and see it after reload');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/academy');
    cy.contains('h1', 'Academy');
    cy.get('#academy-title').clear().type(title);
    cy.get('.ProseMirror').click().type(`{selectAll}{del}${body}`);
    cy.contains('button', 'Save').click();
    cy.expectToast('Academy content saved');

    cy.reload();
    cy.get('#academy-title').should('have.value', title);
    cy.get('.ProseMirror').should('contain.text', body);

    cy.step('Admins can preview the saved Academy page');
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
    cy.get('footer').should('be.visible');
  });
});

