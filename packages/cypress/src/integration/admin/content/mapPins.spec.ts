import { MOCK_DATA } from '../../../data';
import { getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);

const pinWithStatus = (status: string) =>
  MOCK_DATA.mapPins.find(({ moderation }) => moderation === status)!;

const accepted = pinWithStatus('accepted');
const awaitingModeration = pinWithStatus('awaiting-moderation');
const improvementsNeeded = pinWithStatus('improvements-needed');
const rejected = pinWithStatus('rejected');

describe('[Admin - Content - Map pins]', () => {
  it('[Admin reviews every map pin, including ones not on the public map]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/map-pins');
    cy.contains('h1', 'Map Pins');

    cy.step('Every seeded pin is listed');
    cy.expectTableRows(MOCK_DATA.mapPins.length);

    cy.step('Each pin shows its moderation status');
    cy.expectModerationStatus(accepted.name!, 'Accepted');
    cy.expectModerationStatus(awaitingModeration.name!, 'Awaiting moderation');
    cy.expectModerationStatus(improvementsNeeded.name!, 'Improvements needed');
    cy.expectModerationStatus(rejected.name!, 'Rejected');

    cy.step('The profile name opens the pin owner');
    cy.contains('tr', accepted.name!).find('button[aria-haspopup=dialog]').click();
    cy.contains('[data-slot=sheet-content] a', 'See live profile');
  });
});
