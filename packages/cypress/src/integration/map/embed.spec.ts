import { MOCK_DATA } from '../../data';

describe('[Map - Embed]', () => {
  beforeEach(() => {
    cy.stubMapTiles();
  });

  it('[Embeds show the accepted pins without the list]', () => {
    cy.viewport(1280, 800);
    cy.visit('/map-embed');

    cy.step('Accepted pins are on the map');
    cy.expectMapPin(MOCK_DATA.users.subscriber.username);
    cy.expectMapPin(MOCK_DATA.users.howto_creator.username);
    cy.expectMapPin(MOCK_DATA.users.research_creator.username);
    cy.expectNoMapPin(MOCK_DATA.users['beta-tester'].username);

    cy.step('There is no list');
    cy.expectNoMapList();

    cy.step('The three pins in Mexico City are not grouped');
    cy.expectNoMapClusters();
    cy.expectMapPin(MOCK_DATA.users.settings_member_new.username);
    cy.expectMapPin(MOCK_DATA.users.settings_workplace_empty.username);
    cy.expectMapPin(MOCK_DATA.users.settings_workplace_new.username);

    cy.step('A profile type in the link shows only pins of that type');
    cy.visit('/map-embed?type=machine-builder');
    cy.expectMapPin(MOCK_DATA.users.settings_machine_new.username);
    cy.expectNoMapPin(MOCK_DATA.users.subscriber.username);
    cy.expectNoMapPin(MOCK_DATA.users.howto_creator.username);

    cy.step('Turning on clusters in the link groups the Mexico City pins');
    cy.visit('/map-embed?clusters=true');
    cy.expectMapCluster(3);
    cy.expectNoMapPin(MOCK_DATA.users.settings_member_new.username);
    cy.expectNoMapPin(MOCK_DATA.users.settings_workplace_empty.username);
    cy.expectNoMapPin(MOCK_DATA.users.settings_workplace_new.username);
  });
});
