import { MOCK_DATA } from '../../data';

const acceptedPins = MOCK_DATA.mapPins.filter(({ moderation }) => moderation === 'accepted');

describe('[Map - Read]', () => {
  beforeEach(() => {
    cy.stubMapTiles();
    cy.interceptMapPins();
  });

  it('[Visitors explore the accepted pins on the map and in the list]', () => {
    cy.viewport(1280, 800);
    cy.visit('/map');
    cy.waitForMapPins();

    cy.step('Accepted pins are on the map and in the list');
    cy.expectMapResults(acceptedPins.length);
    cy.expectMapPin(MOCK_DATA.users.howto_creator.username);
    cy.expectMapCard(MOCK_DATA.users.howto_creator.username);
    cy.expectMapCard(MOCK_DATA.users.research_creator.username);

    cy.step('PRO members are listed first');
    cy.expectFirstMapCardPro();

    cy.step('Pins awaiting moderation, needing improvements or rejected are hidden');
    cy.expectNoMapPin(MOCK_DATA.users['beta-tester'].username);
    cy.expectNoMapCard(MOCK_DATA.users['beta-tester'].username);
    cy.expectNoMapPin(MOCK_DATA.users.admin.username);
    cy.expectNoMapCard(MOCK_DATA.users.admin.username);
    cy.expectNoMapPin(MOCK_DATA.users.event_reader.username);
    cy.expectNoMapCard(MOCK_DATA.users.event_reader.username);
    cy.expectNoMapPin(MOCK_DATA.users.mapview_testing_rejected.username);
    cy.expectNoMapCard(MOCK_DATA.users.mapview_testing_rejected.username);

    cy.step('The three pins in Mexico City are grouped together');
    cy.expectMapCluster(3);
    cy.expectNoMapPin(MOCK_DATA.users.settings_member_new.username);

    cy.step('Clicking a pin opens its profile and puts its link in the address bar');
    cy.clickMapPin(MOCK_DATA.users.subscriber.username);
    cy.expectMapPopup(MOCK_DATA.users.subscriber.username);
    cy.location('hash').should('eq', `#${MOCK_DATA.users.subscriber.username}`);
    cy.expectMapCardSelected(MOCK_DATA.users.subscriber.username);

    cy.step('Opening that link shows the same profile');
    cy.reload();
    cy.waitForMapPins();
    cy.expectMapPopup(MOCK_DATA.users.subscriber.username);
    cy.expectMapCardSelected(MOCK_DATA.users.subscriber.username);

    cy.step('Clicking the empty map closes the profile and clears the link');
    cy.clickEmptyMap();
    cy.expectNoMapPopup();
    cy.location('hash').should('eq', '');

    cy.step('Clicking a card in the list opens the same profile');
    cy.clickMapCard(MOCK_DATA.users.subscriber.username);
    cy.expectMapCardSelected(MOCK_DATA.users.subscriber.username);
    cy.expectMapPopup(MOCK_DATA.users.subscriber.username);
    cy.location('hash').should('eq', `#${MOCK_DATA.users.subscriber.username}`);
  });

  it('[Mobile visitors switch between the map and the list]', () => {
    cy.viewport(375, 812);
    cy.visit('/map');
    cy.waitForMapPins();
    cy.expectNoMobileMapList();

    cy.step('The list view replaces the map');
    cy.showMobileMapList();
    cy.expectMobileMapList();

    cy.step('The map view brings the map back');
    cy.showMobileMap();
    cy.expectNoMobileMapList();
  });
});
