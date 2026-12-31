import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const member = getTenantUser(MOCK_DATA.users['beta-tester']);
const acceptedPins = MOCK_DATA.mapPins.filter(({ moderation }) => moderation === 'accepted');

describe('[Map - Moderation]', () => {
  beforeEach(() => {
    cy.stubMapTiles();
    cy.interceptMapPins();
  });

  it('[Members see their own pin while it awaits moderation]', () => {
    cy.viewport(1280, 800);
    cy.signIn(member.email, member.password);
    cy.visit('/map');
    cy.waitForMapPins();

    cy.step('Their pin shows the awaiting moderation icon');
    cy.expectMapPinAwaitingModeration(member.username);

    cy.step('Their pin is listed with the accepted ones');
    cy.expectMapResults(acceptedPins.length + 1);
    cy.expectMapCard(member.username);

    cy.step('Other members pins that are not accepted stay hidden');
    cy.expectNoMapPin(MOCK_DATA.users.admin.username);
    cy.expectNoMapCard(MOCK_DATA.users.admin.username);
  });
});
