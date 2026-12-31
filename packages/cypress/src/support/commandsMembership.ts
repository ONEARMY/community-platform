export {};

declare global {
  namespace Cypress {
    interface Chainable {
      startMembershipInStripe(email: string): Chainable<void>;
      endMembershipInStripe(email: string): Chainable<void>;
      expectSupporterBadge(): Chainable<void>;
      expectNoSupporterBadge(): Chainable<void>;
    }
  }
}

const subscription = (customer: string, status: 'active' | 'canceled') => ({
  id: `sub_test_${customer}`,
  object: 'subscription',
  customer,
  status,
  cancel_at: null,
});

Cypress.Commands.add('startMembershipInStripe', (email: string) => {
  Cypress.log({ displayName: 'startMembershipInStripe', message: `${email} pays for a membership` });

  const customer = `cus_test_${email}`;

  cy.task('sendStripeEvent', { type: 'customer.subscription.created', object: subscription(customer, 'active') }, { log: false });
  cy.task(
    'sendStripeEvent',
    {
      type: 'invoice.payment_succeeded',
      object: {
        id: `in_test_${crypto.randomUUID()}`,
        object: 'invoice',
        customer,
        billing_reason: 'subscription_create',
        amount_paid: 100,
        currency: 'eur',
        lines: { data: [] },
      },
    },
    { log: false },
  );
});

Cypress.Commands.add('endMembershipInStripe', (email: string) => {
  Cypress.log({ displayName: 'endMembershipInStripe', message: `The membership of ${email} ends` });

  cy.task<string>('endStripeCustomer', email, { log: false }).then((customer) => {
    cy.task(
      'sendStripeEvent',
      { type: 'customer.subscription.deleted', object: subscription(customer, 'canceled') },
      { log: false },
    );
  });
});

Cypress.Commands.add('expectSupporterBadge', () => {
  Cypress.log({ displayName: 'expectSupporterBadge', message: 'Expect the supporter badge' });

  cy.get('[data-testid=badge_pro]', { log: false }).should('contain', 'PRO');
});

Cypress.Commands.add('expectNoSupporterBadge', () => {
  Cypress.log({ displayName: 'expectNoSupporterBadge', message: 'Expect no supporter badge' });

  cy.get('[data-testid=badge_pro]', { log: false }).should('not.exist');
});
