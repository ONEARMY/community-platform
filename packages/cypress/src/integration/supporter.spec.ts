import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

const supporter = getTenantUser(MOCK_DATA.users.subscriber);

const stripeReturnUrl = (email: string) =>
  `/support?payment=success&customer=cus_test_${encodeURIComponent(email)}&email=${encodeURIComponent(email)}&name=Test%20Supporter`;

describe('[Supporter]', () => {
  it('[Collects supporter details and starts checkout]', () => {
    cy.step('Stub the checkout call so the flow stops at the Stripe boundary');
    cy.intercept('POST', '/api/stripe', {
      statusCode: 500,
      body: { error: 'stubbed at the Stripe boundary' },
    }).as('startCheckout');

    cy.visit('/support');

    cy.step('Choose a plan and fill in supporter details');
    cy.get('[data-cy=price-option]').first().click();
    cy.get('[data-cy=supporter-name]').clear().type('Test Supporter');
    cy.get('[data-cy=supporter-email]').clear().type(supporter.email);

    cy.step('Submitting sends the selected plan and details to the server');
    cy.get('[data-cy=supporter-submit]').click();

    cy.wait('@startCheckout').its('request.body').should('deep.include', {
      action: 'elements_subscription',
      name: 'Test Supporter',
      email: supporter.email,
    });
  });

  it('[New supporter returns from Stripe and sets up their account]', () => {
    const newSupporter = getTenantUser({ email: 'new_supporter@test.com' });
    const password = 'new-supporter-password';

    cy.visit(stripeReturnUrl(newSupporter.email));

    cy.step('Returning from payment creates their account and asks for a password');
    cy.get('[data-cy=supporter-account-form]').contains('h1', 'Set up your account');
    cy.get('[data-cy=supporter-set-password]').should('contain', 'Set password');

    cy.step('Setting a password moves them on to email preferences');
    cy.get('[data-cy=supporter-password]').type(password);
    cy.get('[data-cy=supporter-set-password]').click();
    cy.location('pathname').should('eq', '/setup-email-preferences');

    cy.step('They can log in with their new account');
    cy.logout();
    cy.fillSignInForm(newSupporter.email, password);
    cy.get('[data-cy=user-menu]').should('exist');
  });

  it('[New supporter sets a password after being logged in]', () => {
    const pendingSupporter = getTenantUser(MOCK_DATA.users.pending_supporter);
    const newPassword = 'new-supporter-password';

    cy.signIn(pendingSupporter.email, pendingSupporter.password);
    cy.visit('/support');

    cy.step('A logged in supporter without a password is asked to set one');
    cy.get('[data-cy=supporter-account-form]').contains('h1', 'Set up your account');
    cy.get('[data-cy=supporter-set-password]').should('contain', 'Set password');
    cy.get('[data-cy=price-option]').should('not.exist');

    cy.step('Reloading the page keeps them on the set password step');
    cy.reload();
    cy.get('[data-cy=supporter-account-form]').contains('h1', 'Set up your account');

    cy.step('A short password cannot be submitted');
    cy.get('[data-cy=supporter-password]').type('abc');
    cy.get('[data-cy=supporter-set-password]').should('be.disabled');

    cy.step('Setting a password moves them on to email preferences');
    cy.get('[data-cy=supporter-password]').clear().type(newPassword);
    cy.get('[data-cy=supporter-set-password]').click();
    cy.location('pathname').should('eq', '/setup-email-preferences');

    cy.step('They can log in with the new password');
    cy.logout();
    cy.fillSignInForm(pendingSupporter.email, newPassword);
    cy.get('[data-cy=user-menu]').should('exist');

    cy.step('The support page no longer asks for a password');
    cy.visit('/support');
    cy.get('[data-cy=price-option]').should('exist');
    cy.get('[data-cy=supporter-account-form]').should('not.exist');
  });
});
