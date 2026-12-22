import { generateNewUserDetails } from '../utils/TestUtils';

const NEW_PASSWORD = 'a-brand-new-password';

describe('[Reset password]', () => {
  it('[Member who forgot their password sets a new one]', () => {
    const member = generateNewUserDetails();
    cy.signUpNewUser(member);
    cy.logout();

    cy.step('Member asks for a reset from the log in page');
    cy.visit('/sign-in');
    cy.get('a[href="/reset-password"]').click();
    cy.contains('h1', 'Reset password');
    cy.get('[data-cy=email]').type(member.email);
    cy.get('[data-cy=submit]').should('be.enabled').click();
    cy.contains(`We've sent a message to ${member.email}.`);
    cy.contains('Check your inbox and spam folder.');

    cy.step('The reset link opens the new password form');
    cy.task('passwordResetToken', member.email).then((token) => cy.visit(`/update-password?token=${token}`));
    cy.contains('Update password');

    cy.step('Both passwords have to match');
    cy.fillNewPasswordForm(NEW_PASSWORD, 'something-else');
    cy.contains('Passwords do not match');

    cy.step('Member sets a new password and is logged in');
    cy.fillNewPasswordForm(NEW_PASSWORD, NEW_PASSWORD);
    cy.location('pathname').should('not.eq', '/update-password');
    cy.get('[data-cy=user-menu]').should('be.visible');

    cy.step('The old password no longer works');
    cy.logout();
    cy.fillSignInForm(member.email, member.password);
    cy.contains("That email and password don't match. Try again.");

    cy.step('Member logs in with the new password');
    cy.signIn(member.email, NEW_PASSWORD);
  });
});
