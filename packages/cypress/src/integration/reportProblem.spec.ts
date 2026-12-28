import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

const member = getTenantUser(MOCK_DATA.users.howto_creator);

describe('[Report a problem]', () => {
  it('[A logged-out visitor reports a problem]', () => {
    cy.step('They open the form over the page with the problem');
    cy.visit('/library?sort=Newest');
    cy.openReportForm();
    cy.contains('[data-slot=dialog-content] p', '/library?sort=Newest');

    cy.step('They need to say who they are and what happened');
    cy.contains('button', 'Send report').click();
    cy.contains('Add your email address, like name@example.com.');
    cy.contains('This field is required');

    cy.step('They fill in the form and add a screenshot');
    cy.typeInDialog('Your email', 'visitor@example.com');
    cy.selectDialogOption('Reason', "I can't log in");
    cy.typeInDialog('Details', 'The log in page stays empty on my phone.');
    cy.contains('This field is required').should('not.exist');
    cy.addReportScreenshot('src/fixtures/images/howto-step-pic1.jpg');

    cy.step('They pass the human check and send the report');
    cy.sendReportAsVisitor();
    cy.contains('Thanks for your report');

    cy.step('They carry on from the page they were on');
    cy.closeDialog();
    cy.location('pathname').should('eq', '/library');
    cy.location('search').should('eq', '?sort=Newest');
  });

  it('[A logged-in member reports a problem]', () => {
    cy.signIn(member.email, member.password);
    cy.visit('/questions');
    cy.openReportForm();

    cy.step("They aren't asked for their email or a human check");
    cy.selectDialogOption('Reason', 'I found a typo or broken link');
    cy.typeInDialog('Details', 'The link to the shredder plans is broken.');
    cy.contains('label', 'Your email').should('not.exist');
    cy.get('input[name="cf-turnstile-response"]').should('not.exist');
    cy.contains('button', 'Send report').click();
    cy.contains('Thanks for your report');
  });
});
