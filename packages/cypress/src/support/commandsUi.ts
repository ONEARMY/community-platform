import { form } from '../../../../src/pages/UserSettings/labels';
import { generateNewUserDetails, IUserSignUpDetails } from '../utils/TestUtils';

// import { visitorDisplayData } from 'oa-components'

export enum UserMenuItem {
  GetStarted = 'GetStarted',
  Profile = 'Profile',
  EditProfile = 'EditProfile',
  Grow = 'Grow',
  Settings = 'Settings',
  LogOut = 'Logout',
}

interface IInfo {
  displayName?: string;
  country?: string;
  description: string;
  website?: string;
}

interface IMapPin {
  searchKeyword: string;
  locationName: string;
}

interface IOrganisationApplication {
  profileType: string;
  username: string;
  displayName: string;
  description: string;
  website?: string;
  image?: string;
}

declare global {
  namespace Cypress {
    interface Chainable {
      addComment(newComment: string): Chainable<void>;
      addReply(reply: string): Chainable<void>;
      addToRichTextField(text: string): Chainable<void>;
      clickMenuItem(menuItem: UserMenuItem): Chainable<void>;
      expectClipboard(text: string): Chainable<void>;
      readClipboard(): Chainable<string>;
      removeShareSheet(): Chainable<void>;
      stubShareSheet(): Chainable<void>;
      deleteDiscussionItem(element: string, item: string): Chainable<void>;
      editDiscussionItem(element: string, oldComment: string, updatedNewComment: string): Chainable<void>;
      signIn(email: string, password: string): Chainable<void>;
      fillSignInForm(email: string, password: string): Chainable<void>;
      submitLogInForm(email: string, password: string): Chainable<void>;
      logout(): Chainable<void>;
      fillSignupForm(email: string, password: string): Chainable<void>;
      fillIntroTitle(intro: string): Chainable<void>;
      fillSettingMapPin(pin: IMapPin): Chainable<void>;

      saveSettingsForm(): Chainable<void>;
      /**
       * Trigger form validation
       */
      screenClick(): Chainable<void>;
      /**
       * Choose from a list people can search, such as tags or countries
       * @param tagName This is typed into the input and chosen from the list
       * @param selector The element around the combobox
       **/
      selectTag(tagName: string, selector?: string): Chainable<void>;
      /**
       * Choose from a short list, such as difficulty or visitor policy
       * @param label The option to choose
       * @param selector The select's trigger
       **/
      selectOption(label: string, selector: string): Chainable<void>;
      openToastLink(label: string): Chainable<void>;
      visitToastLink(label: string): Chainable<void>;
      selectCard(label: string, selector?: string): Chainable<void>;
      sendMessage(message: string): Chainable<void>;
      visitWithUsefulVote(path: string): Chainable<void>;
      clickUseful(): Chainable<void>;
      clickUsefulLoggedOut(): Chainable<void>;
      usefulCount(): Chainable<number>;
      expectUsefulCount(count: number): Chainable<void>;
      expectLoginWithReturnTo(path: string): Chainable<void>;
      clickDelete(contentType: 'Project' | 'Research'): Chainable<void>;
      cancelConfirmModal(): Chainable<void>;
      fillNewPasswordForm(password: string, repeatPassword: string): Chainable<void>;
      openFocusChoices(): Chainable<void>;
      expectFocusChoice(displayName: string): Chainable<void>;
      expectThemeColour(variable: string, colour: string): Chainable<void>;
      expectNewsMemberCta(text: string): Chainable<void>;
      expectNoNewsMemberCta(): Chainable<void>;
      clickNewsCtaLogIn(): Chainable<void>;
      visitAndLoadBanner(path: string): Chainable<void>;
      reloadAndLoadBanner(): Chainable<void>;
      expectBanner(text: string): Chainable<void>;
      expectNoBanner(): Chainable<void>;
      clickBanner(): Chainable<void>;
      closeBanner(): Chainable<void>;
      expectLightboxImage(image: string): Chainable<void>;
      closeLightbox(): Chainable<void>;
      expectFirstImpactTile(label: string, value: string): Chainable<void>;
      expectCommentsInView(): Chainable<void>;
      sortComments(option: 'Oldest' | 'Newest' | 'Most Useful'): Chainable<void>;
      expectCommentOrder(comments: string[]): Chainable<void>;
      moveResearchUpdateUp(title: string): Chainable<void>;
      moveResearchUpdateDown(title: string): Chainable<void>;
      expectResearchUpdateOrder(titles: string[]): Chainable<void>;
      expectPublishedResearchUpdateOrder(titles: string[]): Chainable<void>;
      setSettingVisitorPolicy(policyText: string, details?: string): Chainable<void>;
      clearSettingVisitorPolicy(): Chainable<void>;
      setSettingBasicUserInfo(info: IInfo): Chainable<void>;
      setSettingImage(image: string, selector: string): Chainable<void>;
      setSettingImpactData(year: number, fields: { name: string, value: number, visible?: boolean }[]): Chainable<void>;
      setSettingPublicContact(): Chainable<void>;

      signUpNewUser(user?: IUserSignUpDetails): Chainable<void>;
      signUpNewOrganisation(user: IUserSignUpDetails): Chainable<void>;
      fillOrganisationApplicationForm(application: IOrganisationApplication): Chainable<void>;
      completeUserProfile(username: string): Chainable<void>;
      setProfileUsername(username: string): Chainable<void>;
      confirmUser(username: string): Chainable<void>;

      toggleUserMenuOn(): Chainable<void>;
      toggleUserMenuOff(): Chainable<void>;
    }
  }
}

/**
 * Create custom commands that can be used within cypress chaining and namespace
 * @remark - any called functions should be 'wrapped' in a cy.wrap('some name') statement to allow chaining
 * @remark - async code should be wrapped in a Cypress.promise block to allow the resolved promise to be
 * used in chained results
 */

Cypress.Commands.add('addToRichTextField', (text: string) => {

  cy.get('[data-cy="field-body"] .ProseMirror').click().type('{moveToEnd}{enter}').type(text);
});

Cypress.Commands.add('saveSettingsForm', () => {
  cy.intercept({ method: 'POST', pathname: '/api/profile' }).as('profileUpdate');
  cy.get('[data-cy=save]').click({ force: true });

  cy.wait('@profileUpdate');
  cy.expectToast('Profile updated.');
});

Cypress.Commands.add('setSettingVisitorPolicy', (policyText: string, details?: string) => {
  cy.step('Set Visitor policy');
  cy.get('[data-testid="openToVisitors-switch"]').click({ force: true });
  cy.selectOption(policyText, '[data-cy="openToVisitors-policy"]');
  if (details) {
    cy.get('[data-cy="openToVisitors-details"]').clear().type(details).blur({ force: true });
  }
});

Cypress.Commands.add('clearSettingVisitorPolicy', () => {
  cy.step('Clear visitor policy');
  cy.get('[data-testid="openToVisitors-switch"]').click({ force: true });
});

Cypress.Commands.add('setSettingBasicUserInfo', (info: IInfo) => {
  const { country, description, displayName, website } = info;

  cy.step('Update Info section');
  displayName && cy.get('[data-cy=displayName').clear().type(displayName);
  cy.get('[data-cy=info-about').clear().type(description);
  country && cy.selectTag(country, '[data-cy=country-dropdown]');
  website && cy.get('[data-cy=website').clear().type(website);
});

Cypress.Commands.add('setSettingImage', (image: string, selector: string) => {
  cy.intercept('POST', '/api/images').as('imageUpload');
  cy.get(`[data-cy=${selector}]`).find(':file').selectFile(`src/fixtures/images/${image}.jpg`, { force: true });
  cy.wait('@imageUpload');
  cy.get(`[data-cy=${selector}] img[src*="${image}"]`).should('be.visible');
});

Cypress.Commands.add('setSettingImpactData', (year: number, fields: { name: string, value: number, visible?: boolean }[]) => {
  cy.step('Save impact data');
  cy.get('[data-cy="tab-Impact"]').click();

  cy.get(`[data-cy="impactForm-${year}-button-edit"]`).click();

  fields.forEach((field) => {
    cy.get(`[data-cy="impactForm-${year}-field-${field.name}-value"]`).clear().type(field.value.toString());
    field.visible === false && cy.get(`[data-cy="impactForm-${year}-field-${field.name}-isVisible"]`).click();
  });
  cy.get(`[data-cy="impactForm-${year}-button-save"]`).click();
  cy.contains('Impact updated.').should('be.visible');
});

Cypress.Commands.add('fillSettingMapPin', (mapPin: IMapPin) => {
  cy.get('[data-cy="osm-geocoding-input"]').clear().type(mapPin.searchKeyword);
  cy.get('[data-cy="osm-geocoding-results"]');
  cy.wait('@fetchAddress').then(() => {
    cy.get('[data-cy="osm-geocoding-results"]').find('li:eq(0)').click();
  });
});

Cypress.Commands.add('setSettingPublicContact', () => {
  cy.step('Opts out of public contact');
  cy.get('[data-cy=isContactable').should('be.checked');
  cy.get('[data-cy=isContactable').click({ force: true });
});

Cypress.Commands.add('fillSignupForm', (email: string, password: string) => {
  cy.log('Fill in sign-up form');
  cy.visit('/sign-up');
  cy.get('input[name="cf-turnstile-token"]').should('not.have.value', '');
  cy.get('[data-cy=email]').clear().type(email);
  cy.get('[data-cy=password]').clear().type(password);
  cy.get('[data-cy=confirm-password]').clear().type(password);
  cy.get('[data-cy=consent]').click({ force: true });
});

Cypress.Commands.add('fillSignInForm', (email: string, password: string) => {
  cy.log('Fill in sign in form');
  cy.visit('/sign-in');
  cy.submitLogInForm(email, password);
});

Cypress.Commands.add('submitLogInForm', (email: string, password: string) => {
  Cypress.log({ displayName: 'submitLogInForm', message: `Log in as ${email}` });

  cy.get('input[name="cf-turnstile-token"]', { log: false }).should('not.have.value', '');
  cy.get('[data-cy=email]', { log: false }).clear({ log: false }).type(email, { log: false });
  cy.get('[data-cy=password]', { log: false }).clear({ log: false }).type(password, { log: false });
  cy.get('[data-cy=submit]', { log: false }).should('be.enabled').click({ log: false });
});

const signInLandingPaths = new Map<string, string>();

Cypress.Commands.add('signIn', (email: string, password: string) => {
  cy.session(
    email,
    () => {
      cy.fillSignInForm(email, password);
      cy.location('pathname')
        .should('not.include', '/sign-in')
        .then((pathname) => {
          signInLandingPaths.set(email, pathname);
        });
    },
    { validate: () => cy.request('/api/profile') },
  );
  cy.then(() => cy.visit(signInLandingPaths.get(email) || '/'));
  cy.get('[data-cy=user-menu]').should('exist');
});

Cypress.Commands.add('logout', () => {
  cy.clearAllCookies();
});

Cypress.Commands.add('fillIntroTitle', (intro: string) => {
  cy.log('Fill in intro title');
  cy.get('[data-cy=intro-title]').clear().type(intro).blur({ force: true });
});

Cypress.Commands.add('toggleUserMenuOn', () => {
  Cypress.log({ displayName: 'OPEN_USER_MENU' });
  cy.get('[data-cy=user-menu]').should('be.visible');
  cy.get('[data-cy=user-menu]').click();
});

Cypress.Commands.add('toggleUserMenuOff', () => {
  Cypress.log({ displayName: 'CLOSE_USER_MENU' });
  cy.get('[data-cy=header]').click({ force: true });
});

Cypress.Commands.add('clickMenuItem', (menuItem: UserMenuItem) => {
  Cypress.log({
    displayName: 'CLICK_MENU_ITEM',
    consoleProps: () => {
      return { menuItem };
    },
  });
  cy.toggleUserMenuOn();
  cy.get(`[data-cy=menu-${menuItem}]`).should('be.visible').click();
});

Cypress.Commands.add('removeShareSheet', () => {
  Cypress.log({ displayName: 'removeShareSheet', message: 'This browser has no share sheet' });
  cy.window({ log: false }).then((win) => {
    Object.defineProperty(win.navigator, 'share', { value: undefined, configurable: true });
  });
});

Cypress.Commands.add('stubShareSheet', () => {
  Cypress.log({ displayName: 'stubShareSheet', message: 'This browser has a share sheet' });
  cy.window({ log: false }).then((win) => {
    Object.defineProperty(win.navigator, 'share', {
      value: cy.stub().as('shareSheet').resolves(),
      configurable: true,
    });
  });
});

Cypress.Commands.add('expectClipboard', (text: string) => {
  Cypress.log({ displayName: 'expectClipboard', message: `Clipboard holds: ${text}` });
  cy.window({ log: false }).then((win) =>
    win.navigator.clipboard.readText().then((copied) => expect(copied).to.equal(text)),
  );
});

Cypress.Commands.add('readClipboard', () => {
  Cypress.log({ displayName: 'readClipboard', message: 'Read the clipboard' });
  return cy.window({ log: false }).then((win) => win.navigator.clipboard.readText());
});

Cypress.Commands.add('screenClick', () => {
  cy.get('[data-cy=header]').click({ force: true });
});

Cypress.Commands.add('openToastLink', (label: string) => {
  cy.contains('a[data-cy=toast-action-link]', label);
  cy.get('[data-cy=submit]').should('not.be.disabled');
  cy.contains('a[data-cy=toast-action-link]', label).click();
});

Cypress.Commands.add('visitToastLink', (label: string) => {
  cy.contains('a[data-cy=toast-action-link]', label)
    .invoke('attr', 'href')
    .then((href) => cy.visit(href as string));
});

Cypress.Commands.add('selectTag', (tagName: string, selector = '[data-cy=tag-select]') => {
  cy.log('Select tag', tagName);
  cy.get(`${selector} [role=combobox]`).click();
  cy.get(`${selector} [role=combobox]`).clear().type(tagName);
  cy.contains('[data-slot=combobox-item]', tagName).click();
  cy.get('[data-slot=combobox-content]').should('not.exist');
});

Cypress.Commands.add('selectOption', (label: string, selector: string) => {
  cy.log('Select option', label);
  cy.get(selector).click();
  cy.contains('[data-slot=select-item]', label).click();
  cy.get(selector).should('contain', label);
});

Cypress.Commands.add('selectCard', (label: string, selector = '[data-cy=category-select]') => {
  cy.log('Select card', label);
  cy.get(selector).contains('h3', label).click();
});

Cypress.Commands.add('addComment', (newComment: string) => {
  cy.get('[data-cy=comments-form]').last().type(newComment);
  cy.get('[data-cy=comment-submit]').last().click();

  cy.contains(newComment);
  cy.get('[data-cy=OwnCommentItem]').contains('less than a minute ago');
});

Cypress.Commands.add('sendMessage', (message: string) => {
  Cypress.log({ displayName: 'sendMessage', message: `Send a message: ${message}` });

  cy.get('[data-cy=SendMessageButton]', { log: false }).click({ log: false });
  cy.get('[data-cy=message]', { log: false }).type(message, { delay: 0, log: false });
  cy.get('[data-cy=contact-submit]', { log: false }).click({ log: false });
});

Cypress.Commands.add('visitWithUsefulVote', (path: string) => {
  Cypress.log({ displayName: 'visitWithUsefulVote', message: `Visit ${path} and wait for my vote to load` });

  cy.intercept({ method: 'GET', pathname: /^\/api\/useful\/(projects|research|questions)\/\d+\/voted$/ }).as('usefulVote');
  cy.visit(path, { log: false });
  cy.wait('@usefulVote', { log: false });
});

Cypress.Commands.add('clickUseful', () => {
  Cypress.log({ displayName: 'clickUseful', message: 'Click the Useful button' });

  cy.get('[data-cy=vote-useful]', { log: false }).first({ log: false }).click({ log: false });
  cy.get('[data-cy=vote-useful]', { log: false }).first({ log: false }).should('be.enabled');
});

Cypress.Commands.add('clickUsefulLoggedOut', () => {
  Cypress.log({ displayName: 'clickUsefulLoggedOut', message: 'Click the Useful button while logged out' });

  cy.get('[data-cy=vote-useful-redirect]', { log: false }).first({ log: false }).click({ log: false });
});

Cypress.Commands.add('usefulCount', () => {
  Cypress.log({ displayName: 'usefulCount', message: 'Read the useful count' });

  return cy.get('[data-cy=ContentStatistics-useful]', { log: false }).invoke({ log: false }, 'text').then(Number);
});

Cypress.Commands.add('expectUsefulCount', (count: number) => {
  Cypress.log({ displayName: 'expectUsefulCount', message: `Expect a useful count of ${count}` });

  cy.get('[data-cy=ContentStatistics-useful]', { log: false }).should('have.text', String(count));
});

Cypress.Commands.add('expectLoginWithReturnTo', (path: string) => {
  Cypress.log({ displayName: 'expectLoginWithReturnTo', message: `Expect the log in page, returning to ${path}` });

  cy.location('pathname', { log: false }).should('eq', '/sign-in');
  cy.location('search', { log: false }).should('eq', `?returnUrl=${encodeURIComponent(path)}`);
});

Cypress.Commands.add('clickDelete', (contentType) => {
  Cypress.log({ displayName: 'clickDelete', message: `Click delete on the ${contentType.toLowerCase()}` });

  cy.get(`[data-cy="${contentType}: delete button"]`, { log: false }).click({ log: false });
});

Cypress.Commands.add('cancelConfirmModal', () => {
  Cypress.log({ displayName: 'cancelConfirmModal', message: 'Cancel the confirmation' });

  cy.get('[data-cy="Confirm.modal: Cancel"]', { log: false }).click({ log: false });
  cy.get('[data-cy="Confirm.modal: Modal"]', { log: false }).should('not.exist');
});

Cypress.Commands.add('fillNewPasswordForm', (password: string, repeatPassword: string) => {
  Cypress.log({ displayName: 'fillNewPasswordForm', message: 'Fill in and submit the new password' });

  cy.get('html[data-hydrated]', { log: false });
  cy.get('[data-cy=password]', { log: false }).clear({ log: false }).type(password, { log: false });
  cy.get('[data-cy=passwordRepeat]', { log: false }).clear({ log: false }).type(repeatPassword, { log: false });
  cy.get('[data-cy=submit]', { log: false }).click({ log: false });
});

Cypress.Commands.add('openFocusChoices', () => {
  Cypress.log({ displayName: 'openFocusChoices', message: 'Open the focus choices' });

  cy.get('[data-cy=focus-change]', { log: false }).click({ log: false });
});

Cypress.Commands.add('expectFocusChoice', (displayName: string) => {
  Cypress.log({ displayName: 'expectFocusChoice', message: `Expect focus choice: ${displayName}` });

  cy.contains('[data-cy=FocusSection] label', displayName, { log: false }).should('be.visible');
});

Cypress.Commands.add('expectThemeColour', (variable: string, colour: string) => {
  Cypress.log({ displayName: 'expectThemeColour', message: `Expect ${variable}: ${colour}` });

  cy.document({ log: false }).should((doc) => {
    const value = getComputedStyle(doc.documentElement).getPropertyValue(variable).trim();

    expect(value, variable).to.equal(colour);
  });
});

Cypress.Commands.add('expectNewsMemberCta', (text: string) => {
  Cypress.log({ displayName: 'expectNewsMemberCta', message: `Expect the members-only call to action: ${text}` });

  cy.get('[data-cy=news-member-cta]', { log: false }).should('contain', text);
});

Cypress.Commands.add('expectNoNewsMemberCta', () => {
  Cypress.log({ displayName: 'expectNoNewsMemberCta', message: 'Expect no members-only call to action' });

  cy.get('[data-cy=news-member-cta]', { log: false }).should('not.exist');
});

Cypress.Commands.add('clickNewsCtaLogIn', () => {
  Cypress.log({ displayName: 'clickNewsCtaLogIn', message: 'Click log in on the call to action' });

  cy.get('[data-cy=news-cta-log-in]', { log: false }).click({ log: false });
});

const waitForBannerAfter = (loadPage: () => void) => {
  const alias = Cypress._.uniqueId('banner');

  cy.intercept({ method: 'GET', pathname: '/api/banner' }).as(alias);
  loadPage();
  cy.wait(`@${alias}`, { log: false });
};

Cypress.Commands.add('visitAndLoadBanner', (path: string) => {
  Cypress.log({ displayName: 'visitAndLoadBanner', message: `Visit ${path} and wait for the banner to load` });

  waitForBannerAfter(() => cy.visit(path, { log: false }));
});

Cypress.Commands.add('reloadAndLoadBanner', () => {
  Cypress.log({ displayName: 'reloadAndLoadBanner', message: 'Reload and wait for the banner to load' });

  waitForBannerAfter(() => cy.reload({ log: false }));
});

Cypress.Commands.add('expectBanner', (text: string) => {
  Cypress.log({ displayName: 'expectBanner', message: `Expect the banner: ${text}` });

  cy.contains('[data-cy=site-banner]', text, { log: false }).should('be.visible');
});

Cypress.Commands.add('expectNoBanner', () => {
  Cypress.log({ displayName: 'expectNoBanner', message: 'Expect no banner' });

  cy.get('[data-cy=site-banner]', { log: false }).should('not.exist');
});

Cypress.Commands.add('clickBanner', () => {
  Cypress.log({ displayName: 'clickBanner', message: 'Click the banner, staying in this tab' });

  cy.get('[data-cy=site-banner]', { log: false })
    .closest('a', { log: false })
    .invoke({ log: false }, 'removeAttr', 'target')
    .click({ log: false });
});

Cypress.Commands.add('closeBanner', () => {
  Cypress.log({ displayName: 'closeBanner', message: 'Close the banner' });

  cy.get('[data-cy=site-banner-close]', { log: false }).click({ log: false });
});

Cypress.Commands.add('expectLightboxImage', (image: string) => {
  Cypress.log({ displayName: 'expectLightboxImage', message: `Expect the lightbox to show: ${image}` });

  cy.get('.pswp', { log: false }).should('be.visible').and('have.class', 'pswp--open');
  cy.get('.pswp', { log: false }).should(($pswp) => {
    const animated = [$pswp[0], $pswp.find('.pswp__bg')[0]];
    const finished = animated.some((el) => el && getComputedStyle(el).transitionProperty === 'none');
    expect(finished, 'lightbox opening animation finished').to.be.true;
  });
  cy.get('.pswp__item[aria-hidden=false] img.pswp__img:not(.pswp__img--placeholder)', { log: false })
    .should('have.attr', 'src')
    .and('include', image);
});

Cypress.Commands.add('closeLightbox', () => {
  Cypress.log({ displayName: 'closeLightbox', message: 'Close the lightbox' });

  cy.get('button[title="Close"]', { log: false }).click({ log: false });
  cy.get('.pswp', { log: false }).should('not.exist');
});

Cypress.Commands.add('expectFirstImpactTile', (label: string, value: string) => {
  Cypress.log({ displayName: 'expectFirstImpactTile', message: `Expect the first impact tile: ${label}, ${value}` });

  cy.get('[data-cy=ImpactPanel] [data-cy^=ImpactTile]', { log: false })
    .first({ log: false })
    .should('contain', label)
    .and('contain', value);
});

Cypress.Commands.add('sortComments', (option) => {
  Cypress.log({ displayName: 'sortComments', message: `Sort comments by: ${option}` });

  cy.get('[data-cy=comment-sort-select] input', { log: false }).click({ force: true, log: false });
  cy.contains('[data-cy=comment-sort-select] .data-cy__menu-list div', option, { log: false }).click({ log: false });
});

Cypress.Commands.add('expectCommentOrder', (comments: string[]) => {
  Cypress.log({ displayName: 'expectCommentOrder', message: `Expect comments in order: ${comments.join(', ')}` });

  cy.get('[data-cy=comment-text]', { log: false }).should(($comments) => {
    expect($comments.toArray().map((comment) => comment.innerText.trim())).to.deep.equal(comments);
  });
});

const RESEARCH_OVERVIEW_ITEM = 'li:has([data-cy=move-update-up])';

const expectOrder = (selector: string, titles: string[]) => {
  cy.get(selector, { log: false }).should(($items) => {
    expect($items).to.have.length(titles.length);
    titles.map((title, index) => expect($items.eq(index)).to.contain(title));
  });
};

Cypress.Commands.add('moveResearchUpdateUp', (title: string) => {
  Cypress.log({ displayName: 'moveResearchUpdateUp', message: `Move ${title} up` });

  cy.contains(RESEARCH_OVERVIEW_ITEM, title, { log: false }).find('[data-cy=move-update-up]', { log: false }).click({ log: false });
});

Cypress.Commands.add('moveResearchUpdateDown', (title: string) => {
  Cypress.log({ displayName: 'moveResearchUpdateDown', message: `Move ${title} down` });

  cy.contains(RESEARCH_OVERVIEW_ITEM, title, { log: false }).find('[data-cy=move-update-down]', { log: false }).click({ log: false });
});

Cypress.Commands.add('expectResearchUpdateOrder', (titles: string[]) => {
  Cypress.log({ displayName: 'expectResearchUpdateOrder', message: `Expect updates in order: ${titles.join(', ')}` });

  expectOrder(RESEARCH_OVERVIEW_ITEM, titles);
});

Cypress.Commands.add('expectPublishedResearchUpdateOrder', (titles: string[]) => {
  Cypress.log({ displayName: 'expectPublishedResearchUpdateOrder', message: `Expect updates on the page in order: ${titles.join(', ')}` });

  expectOrder('[data-cy^="ResearchUpdate:"]', titles);
});

Cypress.Commands.add('expectCommentsInView', () => {
  Cypress.log({ displayName: 'expectCommentsInView', message: 'Expect the page to be scrolled to the comments' });

  cy.get('#discussion', { log: false }).should(($comments) => {
    const { top, bottom } = $comments[0].getBoundingClientRect();
    const { innerHeight } = $comments[0].ownerDocument.defaultView;

    expect(top, 'top of the comments').to.be.lessThan(innerHeight);
    expect(bottom, 'bottom of the comments').to.be.greaterThan(0);
  });
});

Cypress.Commands.add('editDiscussionItem', (element, oldComment, updatedNewComment) => {
  cy.get(`[data-cy="${element}: actions button"]`).last().click();
  cy.get(`[data-cy="${element}: edit button"]`).click();
  cy.get('[data-cy=edit-comment]').as('editField');
  cy.get('@editField').clear({ force: true });
  cy.get('@editField').type(updatedNewComment);
  cy.get('[data-cy=edit-comment-submit]').click();
  cy.get('@editField').should('not.exist');

  cy.get(`[data-cy=Own${element}]`).contains(updatedNewComment);
  cy.get(`[data-cy=Own${element}]`).contains('less than a minute ago');
  cy.get(`[data-cy=Own${element}]`).contains(oldComment).should('not.exist');
});

Cypress.Commands.add('deleteDiscussionItem', (element, item) => {
  cy.get(`[data-cy="${element}: actions button"]`).last().click();
  cy.get(`[data-cy="${element}: delete button"]`).click();
  cy.get('[data-cy="Confirm.modal: Confirm"]').last().click();

  cy.contains(item).should('not.exist');
});

Cypress.Commands.add('addReply', (reply: string) => {
  cy.get('[data-cy=show-replies]').first().click({ force: true });
  cy.get('[data-cy=reply-form]').first().type(reply);
  cy.get('[data-cy=reply-submit]').first().click();

  cy.get('[data-cy=OwnReplyItem]').contains(reply);
});

Cypress.Commands.add('signUpNewUser', (user?) => {
  cy.log('Generate new user details');
  const { email, password } = user || generateNewUserDetails();

  cy.fillSignupForm(email, password);
  cy.get('[data-cy=submit]').click();
  cy.url().should('include', 'sign-up-message');
});

Cypress.Commands.add('signUpNewOrganisation', (user: IUserSignUpDetails) => {
  cy.log('Sign up a new organisation account');
  cy.visit('/sign-up/organisation');
  cy.get('[data-cy=email]').clear().type(user.email);
  cy.get('[data-cy=password]').clear().type(user.password);
  cy.get('[data-cy=confirm-password]').clear().type(user.password);
  cy.get('[data-cy=consent]').click({ force: true });
  cy.get('[data-cy=submit]').click();
  cy.url().should('include', 'sign-up-message');
});

Cypress.Commands.add('fillOrganisationApplicationForm', (application: IOrganisationApplication) => {
  cy.log('Fill in the organisation application form');
  cy.visit('/organisation-application');
  cy.get(`[data-cy=${application.profileType}]`).first().click();
  cy.get('[data-cy=username]').clear().type(application.username);
  cy.get('[data-cy=displayName]').clear().type(application.displayName);
  cy.get('[data-cy=about]').clear().type(application.description);
  if (application.website) {
    cy.get('[data-cy=website]').clear().type(application.website);
  }
  cy.setSettingImage(application.image || 'profile-cover-1', 'coverImages');
});

Cypress.Commands.add('completeUserProfile', (username) => {
  cy.log('Complete user profile');
  cy.visit('/settings');
  cy.get('[data-cy=username]').then(($el) => {
    if (!$el.prop('disabled')) {
      cy.wrap($el).clear().type(username);
    }
  });
  cy.setSettingImage('avatar', 'userImage');
  cy.setSettingBasicUserInfo({
    displayName: username,
    description: `${username} profile description.`,
  });
  cy.saveSettingsForm();
});

Cypress.Commands.add('setProfileUsername', (username: string) => {
  cy.log('Set profile username (without completing profile)');
  cy.visit('/settings');
  cy.get('[data-cy=username]').clear().type(username);
  cy.get('[data-cy=displayName').clear().type(username);
  cy.get('[data-cy=info-about').clear().type(`${username} profile`);
  cy.get('[data-cy=save]').click({ force: true });
  cy.get('[data-cy=errors-container]').should('not.exist');
  cy.expectToast('Username updated.');
});
