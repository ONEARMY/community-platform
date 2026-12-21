export {};

declare global {
  namespace Cypress {
    interface Chainable {
      stubMapTiles(): Chainable<void>;
      interceptMapPins(): Chainable<void>;
      waitForMapPins(): Chainable<void>;
      searchMapPlace(keyword: string): Chainable<void>;
      clickMapPin(username: string): Chainable<void>;
      clickMapCard(username: string): Chainable<void>;
      clickEmptyMap(): Chainable<void>;
      toggleMapMemberType(displayName: string): Chainable<void>;
      openMapFilters(): Chainable<void>;
      toggleMapFilterProfile(displayName: string): Chainable<void>;
      expectMapFilterProfile(displayName: string): Chainable<void>;
      showMapFilterResults(): Chainable<void>;
      showMobileMapList(): Chainable<void>;
      showMobileMap(): Chainable<void>;
      expectMapPin(username: string): Chainable<void>;
      expectNoMapPin(username: string): Chainable<void>;
      expectMapPinAwaitingModeration(username: string): Chainable<void>;
      expectMapCluster(count: number): Chainable<void>;
      expectNoMapClusters(): Chainable<void>;
      expectMapPopup(username: string): Chainable<void>;
      expectNoMapPopup(): Chainable<void>;
      expectMapResults(count: number): Chainable<void>;
      expectMapCard(username: string): Chainable<void>;
      expectNoMapCard(username: string): Chainable<void>;
      expectMapCardSelected(username: string): Chainable<void>;
      expectFirstMapCardPro(): Chainable<void>;
      expectNoMapList(): Chainable<void>;
      expectMobileMapList(): Chainable<void>;
      expectNoMobileMapList(): Chainable<void>;
    }
  }
}

const quiet = { log: false };

const BLANK_TILE = '<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256"/>';
const TILE_HOST = /\.basemaps\.cartocdn\.com$/;

const DESKTOP_LIST = '[data-cy=CardList-desktop]';
const ANY_LIST = '[data-cy^=CardList]';
const MOBILE_LIST = '[data-cy=CardList-mobile]';
const CARD = '[data-cy^=CardListItem]';
const SELECTED_CARD = '[data-cy=CardListItem-selected]';
const RESULTS = '[data-cy=list-results]';
const POPUP = '[data-cy=PinProfile]';
const MAP = '.markercluster-map';
const CLUSTER = '.icon-cluster-many';
const CLUSTER_COUNT = `${CLUSTER} .icon-cluster-text`;
const MEMBER_TYPE = '[data-cy^=MemberTypeVerticalList-Item]';
const FILTER_OPEN_BUTTON = '[data-cy=MapFilterList-OpenButton]:visible';
const FILTER_WINDOW = '[data-cy=MapFilterList]';
const FILTER_PROFILE = '[data-cy^=MapFilterListItem-profile]';
const FILTER_SHOW_RESULTS_BUTTON = '[data-cy=MapFilterList-ShowResultsButton]';
const SEARCH_INPUT = '[data-cy=osm-geocoding-input]:visible';
const SEARCH_RESULTS = '[data-cy=osm-geocoding-results]:visible li';
const MOBILE_LIST_BUTTON = '[data-cy=ShowMobileListButton]';
const MOBILE_MAP_BUTTON = '[data-cy=ShowMapButton]';
const PRO_BADGE = '[data-testid="Username: pro badge"]';
const AWAITING_MODERATION_ICON = /map-unpproved-pin|^data:image\/svg\+xml/;

const pin = (username: string) => `[data-cy=pin-${username}]`;

const resultsText = (count: number) => `${count} ${count === 1 ? 'result' : 'results'} in view`;

const logStep = (displayName: string, message: string) => {
  Cypress.log({ displayName, message });
};

Cypress.Commands.add('stubMapTiles', () => {
  logStep('stubMapTiles', 'Return blank map tiles');
  cy.intercept(
    { method: 'GET', hostname: TILE_HOST },
    {
      statusCode: 200,
      headers: { 'content-type': 'image/svg+xml', 'access-control-allow-origin': '*' },
      body: BLANK_TILE,
    },
  );
});

Cypress.Commands.add('interceptMapPins', () => {
  logStep('interceptMapPins', 'Watch for the map pins request');
  cy.intercept({ method: 'GET', pathname: '/api/map-pins' }).as('mapPins');
});

Cypress.Commands.add('waitForMapPins', () => {
  logStep('waitForMapPins', 'Wait for the map pins to load');
  cy.wait('@mapPins', quiet);
});

Cypress.Commands.add('searchMapPlace', (keyword: string) => {
  logStep('searchMapPlace', keyword);
  cy.get(SEARCH_INPUT, quiet).clear(quiet).type(keyword, quiet);
  cy.wait('@fetchAddress', quiet);
  cy.get(SEARCH_RESULTS, quiet).first(quiet).click(quiet);
});

Cypress.Commands.add('clickMapPin', (username: string) => {
  logStep('clickMapPin', username);
  cy.get(pin(username), quiet).click(quiet);
});

Cypress.Commands.add('clickMapCard', (username: string) => {
  logStep('clickMapCard', username);
  cy.get(DESKTOP_LIST, quiet).contains(CARD, username, quiet).click(quiet);
});

Cypress.Commands.add('clickEmptyMap', () => {
  logStep('clickEmptyMap', 'Click an empty part of the map');
  cy.get(MAP, quiet).click('bottomLeft', quiet);
});

Cypress.Commands.add('toggleMapMemberType', (displayName: string) => {
  logStep('toggleMapMemberType', displayName);
  cy.get(`${MEMBER_TYPE}[title="${displayName}"]:visible`, quiet).click(quiet);
});

Cypress.Commands.add('openMapFilters', () => {
  logStep('openMapFilters', 'Open the filter window');
  cy.get(FILTER_OPEN_BUTTON, quiet).click(quiet);
  cy.get(FILTER_WINDOW, quiet).first(quiet).should('be.visible');
});

Cypress.Commands.add('toggleMapFilterProfile', (displayName: string) => {
  logStep('toggleMapFilterProfile', displayName);
  cy.get(FILTER_WINDOW, quiet)
    .first(quiet)
    .contains(FILTER_PROFILE, displayName, quiet)
    .click(quiet);
});

Cypress.Commands.add('expectMapFilterProfile', (displayName: string) => {
  logStep('expectMapFilterProfile', displayName);
  cy.get(FILTER_WINDOW, quiet)
    .first(quiet)
    .contains(FILTER_PROFILE, displayName, quiet)
    .should('be.visible');
});

Cypress.Commands.add('showMapFilterResults', () => {
  logStep('showMapFilterResults', 'Close the filter window');
  cy.get(FILTER_SHOW_RESULTS_BUTTON, quiet).click(quiet);
  cy.get(FILTER_WINDOW, quiet).should('not.exist');
});

Cypress.Commands.add('showMobileMapList', () => {
  logStep('showMobileMapList', 'Show the list view');
  cy.get(MOBILE_LIST_BUTTON, quiet).click(quiet);
});

Cypress.Commands.add('showMobileMap', () => {
  logStep('showMobileMap', 'Show the map view');
  cy.get(MOBILE_MAP_BUTTON, quiet).click(quiet);
});

Cypress.Commands.add('expectMapPin', (username: string) => {
  logStep('expectMapPin', username);
  cy.get(pin(username), quiet).should('exist');
});

Cypress.Commands.add('expectNoMapPin', (username: string) => {
  logStep('expectNoMapPin', username);
  cy.get(pin(username), quiet).should('not.exist');
});

Cypress.Commands.add('expectMapPinAwaitingModeration', (username: string) => {
  logStep('expectMapPinAwaitingModeration', username);
  cy.get(pin(username), quiet).should('have.attr', 'src').and('match', AWAITING_MODERATION_ICON);
});

Cypress.Commands.add('expectMapCluster', (count: number) => {
  logStep('expectMapCluster', `${count}`);
  cy.get(CLUSTER_COUNT, quiet).should('have.text', `${count}`);
});

Cypress.Commands.add('expectNoMapClusters', () => {
  logStep('expectNoMapClusters', 'No clusters');
  cy.get(CLUSTER, quiet).should('not.exist');
});

Cypress.Commands.add('expectMapPopup', (username: string) => {
  logStep('expectMapPopup', username);
  cy.contains(POPUP, username, quiet).should('be.visible');
});

Cypress.Commands.add('expectNoMapPopup', () => {
  logStep('expectNoMapPopup', 'No popup');
  cy.get(POPUP, quiet).should('not.exist');
});

Cypress.Commands.add('expectMapResults', (count: number) => {
  logStep('expectMapResults', resultsText(count));
  cy.get(`${DESKTOP_LIST} ${RESULTS}`, quiet).should('have.text', resultsText(count));
});

Cypress.Commands.add('expectMapCard', (username: string) => {
  logStep('expectMapCard', username);
  cy.get(DESKTOP_LIST, quiet)
    .contains(CARD, username, quiet)
    .scrollIntoView(quiet)
    .should('be.visible');
});

Cypress.Commands.add('expectNoMapCard', (username: string) => {
  logStep('expectNoMapCard', username);
  cy.get(DESKTOP_LIST, quiet).should('not.contain', username);
});

Cypress.Commands.add('expectMapCardSelected', (username: string) => {
  logStep('expectMapCardSelected', username);
  cy.get(DESKTOP_LIST, quiet)
    .contains(SELECTED_CARD, username, quiet)
    .scrollIntoView(quiet)
    .should('be.visible');
});

Cypress.Commands.add('expectFirstMapCardPro', () => {
  logStep('expectFirstMapCardPro', 'First card has the PRO badge');
  cy.get(DESKTOP_LIST, quiet).find(CARD, quiet).first(quiet).find(PRO_BADGE, quiet).should('exist');
});

Cypress.Commands.add('expectNoMapList', () => {
  logStep('expectNoMapList', 'No list');
  cy.get(ANY_LIST, quiet).should('not.exist');
});

Cypress.Commands.add('expectMobileMapList', () => {
  logStep('expectMobileMapList', 'List view is shown');
  cy.get(MOBILE_LIST, quiet).should('be.visible');
});

Cypress.Commands.add('expectNoMobileMapList', () => {
  logStep('expectNoMobileMapList', 'List view is hidden');
  cy.get(MOBILE_LIST, quiet).should('not.be.visible');
});
