import { MOCK_DATA } from '../data';
import { UserMenuItem } from '../support/commandsUi';
import { getTenantUser } from '../utils/TestUtils';

describe('[Common]', () => {
  it('[Default Page]', () => {
    cy.step('The home page is /news');
    cy.visit('/').url().should('include', '/news');
  });

  it('[Page Navigation]', () => {
    cy.visit('/library');

    cy.step('Go to Academy page');
    cy.get('[data-cy=page-link]:visible').contains('Academy').click();
    cy.url().should('include', '/academy/intro');

    cy.step('Go to library page');
    cy.get('[data-cy=page-link]:visible').contains('Projects').click();
    cy.get('[data-cy=page-link]:visible').contains('Library').click();
    cy.url().should('include', '/library');
  });

  it('[Terms and Privacy]', () => {
    cy.viewport(1280, 1000);
    cy.step('Terms of Service opens from the footer');
    cy.visit('/library');
    cy.get('footer').within(() => {
      cy.contains('p', 'Help us build the').then(($text) => {
        cy.contains('a', 'Terms of Service').then(($link) => {
          expect($link[0].getBoundingClientRect().top).to.be.greaterThan(
            $text[0].getBoundingClientRect().bottom,
          );
        });
      });
    });
    cy.contains('footer a', 'Terms of Service').click();
    cy.location('pathname').should('eq', '/terms');
    cy.contains('h1', 'Terms of Service');
    cy.contains('Last updated');

    cy.step('Privacy Policy opens from the footer');
    cy.contains('footer a', 'Privacy Policy').click();
    cy.location('pathname').should('eq', '/privacy');
    cy.contains('h1', 'Privacy Policy');
    cy.contains('Last updated');

    cy.step('The privacy page links back to the terms');
    cy.contains('main a', 'Terms of Service').click();
    cy.location('pathname').should('eq', '/terms');
  });

  describe('[User Menu]', () => {
    it('[By Anonymous]', () => {
      cy.step('Login and Join buttons are available');
      cy.visit('/library');
      cy.get('[data-cy=login]').should('be.visible');
      cy.get('[data-cy=join]').should('be.visible');
      cy.get('[data-cy=user-menu]').should('not.exist');
    });

    it('[By Authenticated]', () => {
      const subscriber = getTenantUser(MOCK_DATA.users.subscriber);
      
      cy.step('Login and Join buttons are unavailable to logged-in users');
      cy.signIn(subscriber.email, subscriber.password);
      cy.visit('/library');
      cy.get('[data-cy=login]', { timeout: 20000 }).should('not.exist');
      cy.get('[data-cy=join]').should('not.exist');

      cy.step('On a phone, the bottom navigation reaches each section');
      cy.viewport(375, 812);
      cy.tapBottomNav('Questions');
      cy.location('pathname').should('eq', '/questions');
      cy.get('[data-cy=question-list-item]').should('be.visible');
      cy.tapBottomNav('Updates');
      cy.location('pathname').should('eq', '/news');
      cy.get('[data-cy=news-list-item]').should('be.visible');
      cy.tapBottomNav('Projects');
      cy.tapBottomNav('Research');
      cy.location('pathname').should('eq', '/research');
      cy.get('[data-cy=ResearchListItem]').should('be.visible');
      cy.tapBottomNav('Projects');
      cy.tapBottomNav('Library');
      cy.location('pathname').should('eq', '/library');
      cy.get('[data-cy=card]').should('be.visible');
      cy.viewport(1000, 1000);

      cy.step('User Menu is toggle');
      cy.toggleUserMenuOn();
      cy.get('[data-cy=user-menu-list]').should('be.visible');
      cy.toggleUserMenuOff();
      cy.get('[data-cy=user-menu-list]').should('not.exist');

      cy.step('Go to Profile');
      cy.clickMenuItem(UserMenuItem.Profile);
      cy.url().should('include', `/u/${subscriber.username}`);

      cy.step('Go to Settings');
      cy.toggleUserMenuOn();
      cy.clickMenuItem(UserMenuItem.Settings);
      cy.url().should('include', 'settings');

      cy.step('Logout the session');
      cy.toggleUserMenuOn();
      cy.clickMenuItem(UserMenuItem.LogOut);
      cy.get('[data-cy=login]', { timeout: 20000 }).should('be.visible');
      cy.get('[data-cy=join]').should('be.visible');
    });
  });
});
