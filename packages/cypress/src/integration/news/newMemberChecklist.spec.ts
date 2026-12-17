import { UserMenuItem } from '../../support/commandsUi';
import { generateNewUserDetails } from '../../utils/TestUtils';

describe('[News.NewMemberChecklist]', () => {
  it('[New member works through the checklist]', () => {
    cy.step('Logged out visitors do not see the checklist');
    cy.visit('/news');
    cy.get('[data-cy=news-list-item]').should('be.visible');
    cy.get('[data-cy=new-member-checklist]').should('not.exist');

    cy.step('A new member sees what to do next');
    const user = generateNewUserDetails();
    cy.signUpNewUser(user);
    cy.visit('/news');
    cy.get('[data-cy=new-member-checklist]').within(() => {
      cy.contains('h2', 'Get started on the community');
      cy.contains('[data-cy=checklist-next-step]', 'Next step: Complete your profile');
      cy.contains('[data-cy=checklist-item-complete]', 'Create your account');
      cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '33');
      cy.get('[data-cy=checklist-done]').should('not.exist');
    });

    cy.step('The user menu shows the same progress');
    cy.toggleUserMenuOn();
    cy.contains('[data-cy=menu-GetStarted]', 'Get started').should('contain', '1 of 3 done');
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
    cy.visit('/news');
    cy.get('[data-cy=new-member-checklist]').within(() => {
      cy.contains('[data-cy=checklist-next-step]', 'Next step: Download the app');
      cy.contains('[data-cy=checklist-item-complete]', 'Complete your profile');
      cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '67');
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
    cy.step('A member with a complete profile can finish early');
    cy.signUpCompletedUser(generateNewUserDetails());
    cy.visit('/news');
    cy.get('[data-cy=new-member-checklist]').within(() => {
      cy.contains('[data-cy=checklist-next-step]', 'Next step: Download the app');
      cy.get('[role=progressbar]').should('have.attr', 'aria-valuenow', '67');
    });

    cy.step('Dismissing the checklist keeps it hidden');
    cy.contains('[data-cy=checklist-done]', "I'm all set up").click();
    cy.get('[data-cy=new-member-checklist]').should('not.exist');
    cy.reload();
    cy.get('[data-cy=news-list-item]').should('be.visible');
    cy.get('[data-cy=new-member-checklist]').should('not.exist');

    cy.step('The user menu brings the checklist back');
    cy.toggleUserMenuOn();
    cy.contains('[data-cy=menu-GetStarted]', '2 of 3 done');
    cy.toggleUserMenuOff();
    cy.clickMenuItem(UserMenuItem.GetStarted);
    cy.url().should('include', '/news');
    cy.get('[data-cy=new-member-checklist]').should('be.visible');

    cy.step('Marking it complete again hides it');
    cy.contains('[data-cy=checklist-done]', "I'm all set up").click();
    cy.get('[data-cy=new-member-checklist]').should('not.exist');
  });
});
