import { MOCK_DATA } from '../data';
import { UserMenuItem } from '../support/commandsUi';
import { getTenantUser } from '../utils/TestUtils';

const subscriber = getTenantUser(MOCK_DATA.users.subscriber);
const betaTester = getTenantUser(MOCK_DATA.users['beta-tester']);
const shareLinkPattern = /^https:\/\/community\.preciousplastic\.com\/\?ref=[A-Z]{1,8}-[A-Z2-9]{4}$/;
const message =
  "I've joined a community of people who share projects, research and ideas. I think you'd love it. Come and have a look!";
const friendUserAgent =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

describe('[Grow]', () => {
  it('[Signed-out visitors can share the plain community link]', () => {
    cy.visit('/grow');
    cy.title().should('eq', 'Help grow the community - Test Site');
    cy.contains('h1', 'Good things grow together');
    cy.contains('community.preciousplastic.com');
    cy.contains('/?ref=').should('not.exist');

    cy.contains('button', 'Copy link').click();
    cy.contains('button', 'Copied');
    cy.expectClipboard('https://community.preciousplastic.com');
    cy.contains('Your link has been opened').should('not.exist');
    cy.get('[data-cy=stamps]').should('not.exist');
  });

  it('[Member invites a friend and sees when their link is opened]', () => {
    cy.visit('/sign-in');
    cy.signIn(subscriber.email, subscriber.password);

    cy.step('The user menu opens the grow page');
    cy.clickMenuItem(UserMenuItem.Grow);
    cy.url().should('include', '/grow');
    cy.contains('h1', 'Good things grow together');
    cy.contains('community.preciousplastic.com/?ref=');

    cy.step("Copy link copies the member's own link and confirms");
    cy.contains('button', 'Copy link').click();
    cy.contains('button', 'Copied');
    cy.contains('Your link has been opened').should('not.exist');
    cy.get('[data-cy=stamps]').should('not.exist');
    cy.readClipboard().should('match', shareLinkPattern).as('shareLink');
    cy.contains('button', 'Copy link');

    cy.step('Without a share sheet, Share message copies the message and link');
    cy.removeShareSheet();
    cy.contains('button', 'Share message').click();
    cy.contains('button', 'Copied, ready to paste');
    cy.get<string>('@shareLink').then((shareLink) => {
      cy.expectClipboard(`${message}\n\n${shareLink}`);
    });

    cy.step('With a share sheet, Share message sends the edited message');
    cy.stubShareSheet();
    cy.get('textarea').clear().type('Come and see what we make');
    cy.contains('button', 'Share message').click();
    cy.get<string>('@shareLink').then((shareLink) => {
      cy.get('@shareSheet').should('have.been.calledWith', {
        text: 'Come and see what we make',
        url: shareLink,
      });
    });

    cy.step('The member sees that a friend opened the link');
    cy.logout();
    cy.get<string>('@shareLink').then((shareLink) => {
      cy.visit(`/${new URL(shareLink).search}`, { headers: { 'user-agent': friendUserAgent } });
    });
    cy.location('search').should('not.include', 'ref=');

    cy.visit('/sign-in');
    cy.signIn(subscriber.email, subscriber.password);
    cy.visit('/grow');
    cy.contains('Your link has been opened once.');
    cy.get('[data-cy=stamps]').children().should('have.length', 1);
    cy.contains('Ambassador pass').should('not.exist');
    cy.logout();

    cy.step('The old settings address leads a beta tester to their pass');
    cy.signIn(betaTester.email, betaTester.password);
    cy.visit('/settings/ambassador');
    cy.location('pathname').should('eq', '/grow');
    cy.location('hash').should('eq', '#results');

    cy.step('They jump to the pass from the hero');
    cy.contains('They can enter');
    cy.contains('a', 'See your results').click();
    cy.get('#results').should('have.focus');
    cy.get('[data-cy=ambassador-pass]').within(() => {
      cy.contains('Ambassador pass');
      cy.contains('They become a member');
      cy.contains('You earn a point for every month they support us');
    });

    cy.step('The checkout link fills in their code');
    cy.contains('a', 'checkout')
      .should('have.attr', 'href')
      .and('match', /^\/support\?ref=[A-Z]{1,8}-[A-Z2-9]{4}$/);
  });
});
