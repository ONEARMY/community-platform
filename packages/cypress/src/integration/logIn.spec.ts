import { MOCK_DATA } from '../data';
import { getTenantUser } from '../utils/TestUtils';

const organisationFromAnotherSite = getTenantUser(MOCK_DATA.organisationFromAnotherSite);
const usernameClashed = getTenantUser(MOCK_DATA.users.username_clashed);

describe('[Log in]', () => {
  it('[An organisation from another site cannot log in here]', () => {
    cy.fillSignInForm(organisationFromAnotherSite.email, organisationFromAnotherSite.password);

    cy.contains("That email and password don't match. Try again.");
    cy.location('pathname').should('eq', '/sign-in');
  });

  it('[A member whose username is taken on another site chooses a new one]', () => {
    const newUsername = `${usernameClashed.username}_new`;

    cy.signIn(usernameClashed.email, usernameClashed.password);

    cy.step('They are asked to choose a new username');
    cy.contains('[data-cy=username-needs-change-dialog]', 'Choose a new username');

    cy.step('They save a new one');
    cy.get('[data-cy=new-username]').type(newUsername);
    cy.contains('button', 'Save username').click();
    cy.expectToast('Username saved.');
    cy.get('[data-cy=username-needs-change-dialog]').should('not.exist');

    cy.step('Their profile uses the new username');
    cy.visit(`/u/${newUsername}`);
    cy.contains(usernameClashed.displayName);
  });
});
