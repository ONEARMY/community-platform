import { MOCK_DATA } from '../data';
import { UserMenuItem } from '../support/commandsUi';
import { getTenantUser } from '../utils/TestUtils';

const subscriber = getTenantUser(MOCK_DATA.users.subscriber);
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
    cy.contains('postcard sent').should('not.exist');
    cy.get('[data-cy=stamps]').should('not.exist');
  });

  it('[Member invites a friend and sees their shares and visits]', () => {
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
    cy.contains('1 postcard sent. The post is on its way.');
    cy.get('[data-cy=stamps]').children().should('have.length', 1);
    cy.readClipboard().should('match', shareLinkPattern).as('shareLink');
    cy.contains('button', 'Copy link');

    cy.step('Without a share sheet, Share message copies the message and link');
    cy.removeShareSheet();
    cy.contains('button', 'Share message').click();
    cy.contains('button', 'Copied, ready to paste');
    cy.contains('2 postcards sent. The post is on its way.');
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
    cy.contains('3 postcards sent. The post is on its way.');

    cy.step('A friend opening the link shows as a visit');
    cy.logout();
    cy.get<string>('@shareLink').then((shareLink) => {
      cy.visit(`/${new URL(shareLink).search}`, { headers: { 'user-agent': friendUserAgent } });
    });
    cy.location('search').should('eq', '');

    cy.visit('/sign-in');
    cy.signIn(subscriber.email, subscriber.password);
    cy.visit('/grow');
    cy.contains('3 postcards sent, opened once.');
    cy.get('[data-cy=stamps]').children().should('have.length', 3);
  });
});
