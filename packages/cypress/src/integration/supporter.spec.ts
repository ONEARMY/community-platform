import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

const supporter = getTenantUser(MOCK_DATA.users.subscriber);
const linkedSupporter = getTenantUser(MOCK_DATA.users.linked_supporter);
const existingMember = getTenantUser(MOCK_DATA.users.howto_creator);

const stripeReturnUrl = (email: string) =>
  `/support?payment=success&customer=cus_test_${encodeURIComponent(email)}&email=${encodeURIComponent(email)}&name=Test%20Supporter&payment_intent_client_secret=${encodeURIComponent(`pi_test_cus_test_${email}_secret_test`)}`;

const existingMemberReturnUrl = (email: string) => `${stripeReturnUrl(email)}&accountExists=true`;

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

    cy.step('Checkout says who secures the payment');
    cy.visit('/support?preview=checkout');
    cy.contains('[data-cy=payment-security]', 'Your payment is secured by Stripe')
      .contains('a', 'Stripe')
      .should('have.attr', 'href', 'https://stripe.com/')
      .and('have.attr', 'target', '_blank');
  });

  it('[New supporter returns from Stripe and sets up their account]', () => {
    const newSupporter = getTenantUser({ email: 'new_supporter@test.com' });
    const password = 'new-supporter-password';

    cy.step('Someone else cannot claim the payment without its secret');
    cy.request({
      method: 'POST',
      url: '/api/stripe/create-account',
      body: {
        name: 'Someone Else',
        clientSecret: `pi_test_cus_test_${newSupporter.email}_secret_guess`,
      },
      failOnStatusCode: false,
    })
      .its('status')
      .should('eq', 403);

    cy.visit(stripeReturnUrl(newSupporter.email));

    cy.step('Returning from payment creates their account and asks about emails first');
    cy.get('[data-cy=supporter-email-preferences]').contains('Get our news by email');
    cy.get('[data-cy=email-preference-all]').click();
    cy.get('[data-cy=email-preferences-submit]').click();

    cy.step('Choosing their emails moves them on to set a password');
    cy.get('[data-cy=supporter-account-form]').contains('h1', 'Set up your account');
    cy.get('[data-cy=supporter-set-password]').should('contain', 'Set password');

    cy.step('Setting a password opens their profile settings, without asking about emails again');
    cy.get('[data-cy=supporter-password]').type(password);
    cy.get('[data-cy=supporter-set-password]').click();
    cy.location('pathname').should('eq', '/settings/profile');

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

  it('[Existing member returns from Stripe and logs in to link their payment]', () => {
    cy.visit(existingMemberReturnUrl(existingMember.email));

    cy.step('They are asked to log in to the account that uses their email');
    cy.get('[data-cy=supporter-login-form]').contains('h2', 'Log in to your account');
    cy.get('[data-cy=supporter-login-form]').should('contain', existingMember.email);

    cy.step('A wrong password is refused');
    cy.get('[data-cy=supporter-login-password]').type('not-their-password');
    cy.get('[data-cy=supporter-login-submit]').click();
    cy.get('[data-cy=supporter-login-form]').should('contain', 'Invalid email or password.');

    cy.step('Logging in links the payment and asks about emails');
    cy.get('[data-cy=supporter-login-password]').clear().type(existingMember.password);
    cy.get('[data-cy=supporter-login-submit]').click();
    cy.get('[data-cy=supporter-email-preferences]').contains('Get our news by email');

    cy.step('Choosing their emails opens their account settings');
    cy.get('[data-cy=email-preferences-submit]').click();
    cy.location('pathname').should('eq', '/settings/account');
    cy.contains('h2', 'Your supporter membership');
    cy.contains('Active');

    cy.step('Their profile shows the supporter badge');
    cy.visit(`/u/${existingMember.username}`);
    cy.expectSupporterBadge();

    cy.step('The badge comes off when their membership ends');
    cy.endMembershipInStripe(existingMember.email);
    cy.reload();
    cy.contains('[data-cy=userDisplayName]', existingMember.username);
    cy.expectNoSupporterBadge();
  });

  it('[Supporter is told they already have a membership]', () => {
    cy.visit('/support');

    cy.step('A visitor using a supporter email is asked to log in instead');
    cy.get('[data-cy=price-option]').first().click();
    cy.get('[data-cy=supporter-name]').clear().type('Linked Supporter');
    cy.get('[data-cy=supporter-email]').clear().type(linkedSupporter.email);
    cy.get('[data-cy=supporter-submit]').click();
    cy.contains("You're already a supporter.");
    cy.contains('a', 'Log in');

    cy.step('A logged in supporter is sent to manage their membership');
    cy.signIn(linkedSupporter.email, linkedSupporter.password);
    cy.visit('/support');
    cy.get('[data-cy=price-option]').first().click();
    cy.get('[data-cy=supporter-submit]').click();
    cy.contains("You're already a supporter.");
    cy.contains('a', 'Manage').should('have.attr', 'href', '/settings/account');
  });
});
