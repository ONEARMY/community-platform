export {};

type SentEmail = {
  subject: string;
  body: string;
  tags: { name: string; value: string }[];
};

declare global {
  namespace Cypress {
    interface Chainable {
      expectEmail(address: string, subject: string, text: string): Chainable<void>;
      expectNoEmail(address: string, text: string): Chainable<void>;
      openEmailLink(address: string, text: string, link: string): Chainable<void>;
    }
  }
}

const EMAIL_POLL_INTERVAL_MS = 250;
const EMAIL_POLL_ATTEMPTS = 60;

const parseBody = ({ body }: SentEmail) => new DOMParser().parseFromString(body, 'text/html').body;

const mentions = (text: string) => (email: SentEmail) => parseBody(email).textContent.includes(text);

function findEmail(address: string, text: string, attemptsLeft = EMAIL_POLL_ATTEMPTS): Cypress.Chainable<SentEmail> {
  return cy.task<SentEmail[]>('sentEmails', address, { log: false }).then((emails) => {
    const email = emails.find(mentions(text));

    if (email) {
      return cy.wrap(email, { log: false });
    }
    if (attemptsLeft === 0) {
      throw new Error(`No email to ${address} mentions "${text}"`);
    }
    cy.wait(EMAIL_POLL_INTERVAL_MS, { log: false });
    return findEmail(address, text, attemptsLeft - 1);
  });
}

Cypress.Commands.add('expectEmail', (address: string, subject: string, text: string) => {
  Cypress.log({ displayName: 'expectEmail', message: `${address} gets "${subject}"` });

  findEmail(address, text).its('subject', { log: false }).should('eq', subject);
});

Cypress.Commands.add('expectNoEmail', (address: string, text: string) => {
  Cypress.log({ displayName: 'expectNoEmail', message: `${address} gets no email mentioning "${text}"` });

  cy.task<SentEmail[]>('sentEmails', address, { log: false }).then((emails) => {
    expect(emails.filter(mentions(text))).to.have.length(0);
  });
});

Cypress.Commands.add('openEmailLink', (address: string, text: string, link: string) => {
  Cypress.log({ displayName: 'openEmailLink', message: `Open "${link}" in the email to ${address}` });

  findEmail(address, text).then((email) => {
    const anchor = Array.from(parseBody(email).querySelectorAll('a')).find(({ textContent }) => textContent.trim() === link);
    const { pathname, search } = new URL(anchor.href);
    cy.visit(`${pathname}${search}`);
  });
});
