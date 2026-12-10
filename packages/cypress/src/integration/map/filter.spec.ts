import { MOCK_DATA } from '../../data';
import { TokyoStubResponse } from '../../fixtures/searchResults';

const acceptedPins = MOCK_DATA.mapPins.filter(({ moderation }) => moderation === 'accepted');

describe('[Map - Filter]', () => {
  beforeEach(() => {
    cy.stubMapTiles();
    cy.interceptMapPins();
    cy.interceptAddressSearchFetch(TokyoStubResponse);
  });

  it('[Visitors narrow the map by profile type and by place]', () => {
    cy.viewport(1280, 800);
    cy.visit('/map');
    cy.waitForMapPins();
    cy.expectMapResults(acceptedPins.length);

    cy.step('Picking Machine Builder shows only machine builders');
    cy.toggleMapMemberType('Machine Builder');
    cy.expectMapResults(1);
    cy.expectMapCard(MOCK_DATA.users.settings_machine_new.username);

    cy.step('Picking it again brings every pin back');
    cy.toggleMapMemberType('Machine Builder');
    cy.expectMapResults(acceptedPins.length);

    cy.step('The filter window narrows the results too');
    cy.openMapFilters();
    cy.toggleMapFilterProfile('Machine Builder');
    cy.showMapFilterResults();
    cy.expectMapResults(1);

    cy.step('Clearing the filter in the window brings every pin back');
    cy.openMapFilters();
    cy.toggleMapFilterProfile('Machine Builder');
    cy.showMapFilterResults();
    cy.expectMapResults(acceptedPins.length);

    cy.step('Searching for Tokyo moves the map there');
    cy.searchMapPlace('Tokyo');
    cy.expectMapResults(1);
    cy.expectMapCard(MOCK_DATA.users.howto_creator.username);
    cy.expectNoMapCard(MOCK_DATA.users.subscriber.username);
  });
});
