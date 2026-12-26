import { MOCK_DATA } from '../../data';
import { UserMenuItem } from '../../support/commandsUi';
import { getTenantUser } from '../../utils/TestUtils';

const friendUserAgent =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36';

describe('[News.NewMemberChecklist]', () => {
  it('[New member works through the checklist]', () => {
    cy.step('Logged out visitors do not see the checklist');
    cy.visit('/news');
    cy.get('[data-cy=news-list-item]').should('be.visible');
    cy.get('[data-cy=new-member-checklist]').should('not.exist');

    cy.step('A new member sees what to do next');
    const user = getTenantUser(MOCK_DATA.users.new_member);
    cy.signIn(user.email, user.password);
    cy.visit('/news');
    cy.get('[data-cy=new-member-checklist]').within(() => {
      cy.contains('h2', 'Get started on the community');
      cy.contains('[data-cy=checklist-next-step]', 'Next step: Complete your profile');
      cy.contains('[data-cy=checklist-item-complete]', 'Create your account');
      cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '25');
      cy.get('[data-cy=checklist-done]').should('not.exist');
    });

    cy.step('The user menu shows the same next step');
    cy.toggleUserMenuOn();
    cy.contains('[data-cy=menu-GetStarted]', 'Get started on the community').should(
      'contain',
      'Next step: Complete your profile',
    );
    cy.toggleUserMenuOff();

    cy.step('Steps can be hidden and shown again');
    cy.get('[aria-label="Hide steps"]').click();
    cy.get('[data-cy=new-member-checklist] [data-cy=checklist-item-todo]').should('not.exist');
    cy.get('[aria-label="Show steps"]').click();

    cy.step('The next step links to settings');
    cy.contains('[data-cy=checklist-item-todo] a', 'Complete your profile').click();
    cy.url().should('include', '/settings');

    cy.step('Completing the profile ticks off the step');
    cy.completeUserProfile(user.username);

    cy.step('Get started in the user menu links to the next step');
    cy.toggleUserMenuOn();
    cy.contains('[data-cy=menu-GetStarted]', 'Next step: Share the community');
    cy.toggleUserMenuOff();
    cy.clickMenuItem(UserMenuItem.GetStarted);
    cy.url().should('include', '/grow');

    cy.step('The checklist shows the same next step');
    cy.visit('/news');
    cy.get('[data-cy=new-member-checklist]').within(() => {
      cy.contains('[data-cy=checklist-next-step]', 'Next step: Share the community');
      cy.contains('[data-cy=checklist-item-complete]', 'Complete your profile');
      cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '50');
    });

    cy.step('The share step links to the grow page, and sharing ticks it off');
    cy.contains('[data-cy=checklist-item-todo] a', 'Share the community').click();
    cy.url().should('include', '/grow');
    cy.intercept('POST', '/api/share').as('share');
    cy.contains('button', 'Copy link').click();
    cy.wait('@share');
    cy.clickMenuItem(UserMenuItem.GetStarted);
    cy.get('[data-cy=new-member-checklist]').within(() => {
      cy.contains('[data-cy=checklist-next-step]', 'Next step: Download the app');
      cy.contains('[data-cy=checklist-item-complete]', 'Share the community');
      cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '75');
    });

    cy.step('The download step shows how to get the app');
    cy.contains('[data-cy=checklist-item-todo] button', 'Download the app').click();
    cy.get('[data-cy=download-app-modal]').within(() => {
      cy.contains('How to download the app');
      cy.contains('Open the share menu');
      cy.contains('Android').click();
      cy.contains('Tap “Download the app”');
    });

    cy.step('Finishing every step hides the checklist for good');
    cy.get('[data-cy=download-app-done]').click();
    cy.get('[data-cy=download-app-modal]').should('not.exist');
    cy.get('[data-cy=new-member-checklist]').should('not.exist');
    cy.reload();
    cy.get('[data-cy=news-list-item]').should('be.visible');
    cy.get('[data-cy=new-member-checklist]').should('not.exist');
    cy.toggleUserMenuOn();
    cy.get('[data-cy=menu-GetStarted]').should('not.exist');
  });

  it('[New member marks the checklist complete]', () => {
    const user = getTenantUser(MOCK_DATA.users.member_one);

    cy.step('A member with a complete profile can finish early');
    cy.signIn(user.email, user.password);
    cy.visit('/news');
    cy.get('[data-cy=new-member-checklist]').within(() => {
      cy.contains('[data-cy=checklist-next-step]', 'Next step: Share the community');
      cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '50');
    });
    cy.toggleUserMenuOn();
    cy.contains('[data-cy=menu-GetStarted]', 'Next step: Share the community');
    cy.toggleUserMenuOff();

    cy.step('Marking it complete hides it and Get started for good');
    cy.contains('[data-cy=checklist-done]', "I'm all set up").click();
    cy.get('[data-cy=new-member-checklist]').should('not.exist');
    cy.reload();
    cy.get('[data-cy=news-list-item]').should('be.visible');
    cy.get('[data-cy=new-member-checklist]').should('not.exist');

    cy.toggleUserMenuOn();
    cy.get('[data-cy=menu-GetStarted]').should('not.exist');
  });

  it('[A friend opening the link ticks off the share step]', () => {
    const user = getTenantUser(MOCK_DATA.users.member_two);

    cy.step('A member finds their link on the grow page, without pressing a button');
    cy.signIn(user.email, user.password);
    cy.visit('/grow');
    cy.contains('community.preciousplastic.com/?ref=')
      .invoke('text')
      .then((text) => text.match(/\?ref=[A-Z]+-[A-Z2-9]{4}/)[0])
      .as('shareSearch', { type: 'static' });
    cy.logout();

    cy.step('A friend opens the link');
    cy.get<string>('@shareSearch').then((search) => {
      cy.visit(`/${search}`, { headers: { 'user-agent': friendUserAgent } });
    });
    cy.location('search').should('not.include', 'ref=');

    cy.step('The member sees the step ticked off');
    cy.visit('/sign-in');
    cy.signIn(user.email, user.password);
    cy.visit('/news');
    cy.contains('[data-cy=checklist-item-complete]', 'Share the community');
    cy.contains('[data-cy=checklist-next-step]', 'Next step: Download the app');
  });
});
