import { MOCK_DATA } from '../data';
import { SingaporeStubResponse } from '../fixtures/searchResults';
import { UserMenuItem } from '../support/commandsUi';
import { generateNewUserDetails, getTenantUser } from '../utils/TestUtils';

const locationStub = {
  administrative: '',
  country: 'Singapore',
  countryCode: 'sg',
  latlng: { lng: '103.8194992', lat: '1.357107' },
  postcode: '578774',
  value: 'Singapore',
};

const mapDetails = {
  searchKeyword: 'singapo',
  locationName: locationStub.value,
};

const settings_member_new = getTenantUser(MOCK_DATA.users.settings_member_new);
const linkedSupporter = getTenantUser(MOCK_DATA.users.linked_supporter);
const newMember = getTenantUser(MOCK_DATA.users.new_member);
const member = getTenantUser(MOCK_DATA.users.member_one);
const betaTester = getTenantUser(MOCK_DATA.users['beta-tester']);

describe('[Settings]', () => {
  beforeEach(() => {
    cy.interceptAddressSearchFetch(SingaporeStubResponse);
    cy.visit('/sign-in');
  });

  it('[Cancel edit profile and get confirmation]', () => {
    cy.signIn(settings_member_new.email, settings_member_new.password);

    cy.step('Go to Edit profile');
    cy.clickMenuItem(UserMenuItem.EditProfile);
    cy.url().should('include', '/settings');
    cy.get('[data-cy=displayName').clear().type('Wrong user');

    cy.step('Confirm shown when attempting to go to another page');
    cy.get('[data-cy=page-link]:visible').contains('Projects').click();
    cy.get('[data-cy=page-link]:visible').contains('Library').click();
    cy.get('[data-cy="Confirm.modal: Modal"]').should('be.visible');
  });

  it('Can create member', () => {
    cy.viewport('macbook-16');

    const country = 'Bolivia';
    const countryCode = 'BO';
    const userImage = 'avatar';
    const displayName = 'ff_settings_member_new';
    const description = "I'm a very active member";
    const profileType = 'member';
    const tag = ['Product Design', 'Accounting'];

    cy.step('Incomplete profile banner visible when logged out');
    cy.get('[data-cy=notificationBanner]').should('not.exist');

    cy.signIn(newMember.email, newMember.password);

    cy.step('Without username, Profile menu directs to settings');
    cy.clickMenuItem(UserMenuItem.Profile);
    cy.url().should('include', '/settings');

    cy.step('Cannot add map pin');
    cy.get('[data-cy="tab-Map"]').click();
    cy.get('[data-cy=descriptionMember]').should('be.visible');
    cy.get('[data-cy=IncompleteProfileTextDisplay]').should('be.visible');
    cy.get('[data-cy=complete-profile-button]').should('be.visible');

    cy.step('Member profile badge shown in header by default');
    cy.get('[data-cy="tab-Profile"]').click();
    cy.get(`[data-cy=MemberBadge-${profileType}]`);

    cy.step('Profile type cannot be changed from settings');
    cy.get('[data-cy=workspace]').should('not.exist');

    cy.step("Can't save without required fields being populated");
    cy.get('[data-cy=save]').click();
    cy.contains('This field is required').should('be.visible');
    cy.get('[data-cy=CompleteProfileHeader]').should('be.visible');

    cy.step('Can set the required fields');
    cy.get('[data-cy=username]').clear().type(newMember.username);
    cy.setSettingBasicUserInfo({
      displayName,
      country,
      description,
    });
    cy.selectTag(tag[0], '[data-cy=profile-tag-select]');
    cy.selectTag(tag[1], '[data-cy=profile-tag-select]');

    cy.step('Errors if trying to upload invalid image');
    cy.get(`[data-cy=userImage]`).find(':file').selectFile(`src/fixtures/files/Example.pdf`, { force: true });
    cy.get('[data-cy=photo-error]').should('be.visible');

    cy.step('Can add avatar');
    cy.setSettingImage(userImage, 'userImage');

    cy.step("Can't add cover image");
    cy.get('[data-cy=coverImages]').should('not.exist');

    cy.saveSettingsForm();

    cy.step('Incomplete profile prompts no longer visible');
    cy.get('[data-cy=incompleteProfileBanner]').should('not.exist');
    cy.get('[data-cy=CompleteProfileHeader]').should('not.exist');

    cy.step('User image shown in header');
    cy.get('[data-cy="header-avatar"]').should('have.attr', 'src').and('include', userImage);

    cy.step('Warns about changes made after saving');
    cy.get('[data-cy=displayName]').type(' again');
    cy.get('[data-cy=page-link]:visible').contains('Projects').click();
    cy.get('[data-cy=page-link]:visible').contains('Library').click();
    cy.contains('You have unsaved changes. Leave this page anyway?');
    cy.cancelConfirmModal();

    cy.step('Updated settings display on profile');
    cy.visit(`u/${newMember.username}`);
    cy.get('[data-cy=emptyProfileMessage]').should('not.exist');
    cy.contains(newMember.username);
    cy.contains(displayName);
    cy.contains(description);
    cy.contains(tag[0]);
    cy.contains(tag[1]);
    cy.get(`[data-cy="country:${countryCode}"]`);
    cy.get(`[data-cy="MemberBadge-${profileType}"]`);
    cy.get('[data-cy="profile-avatar"]').should('have.attr', 'src').and('include', userImage);

    cy.step('Can add map pin');
    cy.get('[data-cy=EditYourProfile]').click({ force: true });
    cy.get('[data-cy="tab-Map"]').click();
    cy.get('[data-cy=descriptionMember]').should('be.visible');
    cy.contains('No map pin yet');
    cy.get('[data-cy=IncompleteProfileTextDisplay]').should('not.exist');
    cy.get('[data-cy=complete-profile-button]').should('not.exist');
    cy.fillSettingMapPin(mapDetails);
    cy.get('[data-cy=save-map-pin]').click();
    cy.contains('Map pin saved.');
    cy.contains('Your current map pin is here:');
    cy.contains(locationStub.country);

    cy.step('Can delete map pin');
    cy.visit('/settings');
    cy.get('[data-cy="tab-Map"]').click();
    cy.get('[data-cy=remove-map-pin]').click();
    cy.get('[data-cy="Confirm.modal: Confirm"]').click();
    cy.contains('No map pin yet');
    cy.get('[data-cy="tab-Profile"]').click();
    cy.get('[data-cy=country-dropdown]').should('be.visible');
  });

  it('Can create space', () => {
    const coverImage = 'profile-cover-1-edited';
    const secondCoverImage = 'profile-cover-2-edited';
    const userImage = 'avatar';
    const displayName = 'new_ff_space';
    const description = 'We have some space to run a workplace';
    const profileType = 'workspace';
    const tag = 'Meetups';
    const website = 'https://wikipedia.com';

    const user = generateNewUserDetails();

    cy.step('Sign up as an organisation and submit the application');
    cy.signUpNewOrganisation(user);
    cy.fillOrganisationApplicationForm({
      profileType,
      username: user.username,
      displayName,
      description,
      website,
      image: coverImage,
    });
    cy.get('[data-cy=submit]').click();
    cy.url().should('include', `/u/${user.username}`);

    cy.step('Profile type cannot be changed from settings');
    cy.visit('/settings');
    cy.get('[data-cy=workspace]').should('not.exist');
    cy.get('[data-cy=member]').should('not.exist');

    cy.step('Can update the profile from settings');
    cy.setSettingImage(userImage, 'userImage');
    cy.setSettingImage(secondCoverImage, 'coverImages-1');
    cy.selectTag(tag, '[data-cy=profile-tag-select]');
    cy.saveSettingsForm();

    cy.step('Updated settings display on profile');
    cy.visit(`u/${user.username}`);
    cy.contains(user.username);
    cy.contains(displayName);
    cy.contains(description);
    cy.contains(tag);
    cy.get(`[data-cy="MemberBadge-${profileType}"]`);
    cy.get('[data-cy="userImage"]').should('have.attr', 'src').and('include', userImage);
    cy.get('[data-cy="profile-cover-image"]').should('have.attr', 'src').and('include', coverImage);

    cy.get('[data-cy="profile-website"]').should('have.attr', 'href', website);

    cy.step('Clicking the cover image opens it in the lightbox');
    cy.get('[data-cy=profile-cover-image]').click();
    cy.expectLightboxImage(coverImage);
    cy.closeLightbox();

    cy.step('The lightbox opens on the image being shown');
    cy.get('button[aria-label="Next image"]').click();
    cy.get('.pswp').should('not.exist');
    cy.get('[data-cy=profile-cover-image]').click();
    cy.expectLightboxImage(secondCoverImage);
    cy.closeLightbox();

    cy.step('Own contact button explains that others can contact you');
    cy.get('[data-cy=SendMessageButton]').click();
    cy.contains('People can contact you');
    cy.closeDialog();
  });
});

it('Notifications', () => {
  cy.signIn(member.email, member.password);

  cy.step('Notification setting not shown when messaging off');
  // TODO: mock no_messaging true
  cy.visit('/settings');
  cy.get('[data-cy=tab-Notifications]').click();
  cy.get('[data-cy=messages-link]').should('not.exist');

  cy.step('Notification setting present for contact feature ');
  // TODO: mock no_messaging false
  cy.visit('/settings');
  cy.get('[data-cy=tab-Notifications]').click();
  cy.get('[data-cy=messages-link]');
});

describe('[Precious Plastic]', () => {
  beforeEach(() => {
    cy.visit('/sign-in');
  });

  it('Can create impact for space', () => {
    const coverImage = 'profile-cover-1-edited';
    const userImage = 'avatar';
    const displayName = 'settings_workplace_new';
    const description = 'We have a precious space.';
    const profileType = 'workspace';
    const tag = 'Shredder';
    const visitorType = 'Open to visitors';
    const visitorDetails = 'Visitors are welcome between 13:00 and 15:00 every day';
    const impactFields = [
      { name: 'plastic', value: 5 },
      { name: 'revenue', value: 10003 },
      { name: 'employees', value: 7 },
      { name: 'volunteers', value: 28 },
      { name: 'machines', value: 2, visible: false },
    ];
    const user = generateNewUserDetails();

    cy.step('Sign up as an organisation and submit the application');
    cy.signUpNewOrganisation(user);
    cy.fillOrganisationApplicationForm({
      profileType,
      username: user.username,
      displayName,
      description,
      image: coverImage,
    });
    cy.get('[data-cy=submit]').click();
    cy.url().should('include', `/u/${user.username}`);

    cy.step('Go to User Settings');
    cy.visit('/settings');
    cy.selectTag(tag, '[data-cy=profile-tag-select]');

    cy.step('Can add avatar');
    cy.setSettingImage(userImage, 'userImage');

    cy.step('Can add contact link and visitor details');
    cy.setSettingVisitorPolicy(visitorType, visitorDetails);
    cy.saveSettingsForm();

    cy.step('Updated settings display on profile');
    cy.visit(`u/${user.username}`);
    cy.contains(user.username);
    cy.contains(displayName);
    cy.contains(description);
    cy.contains(tag);
    cy.get('[data-cy="ImpactPanel"]').contains('a', 'Add impact data');
    cy.get(`[data-cy="MemberBadge-${profileType}"]`);
    cy.get('[data-cy="userImage"]').should('have.attr', 'src').and('include', userImage);
    cy.get('[data-cy="profile-cover-image"]').should('have.attr', 'src').and('include', coverImage);

    cy.step('Can see visitor policy');
    cy.get('[data-cy=tag-openToVisitors]').contains(visitorType).click();
    cy.get('[data-cy=VisitorModal]').contains(visitorDetails);
    cy.closeDialog();

    cy.step('Set and display impact data');
    cy.visit('/settings');
    cy.setSettingImpactData(2022, impactFields);
    cy.visit(`u/${user.username}`);

    cy.get('[data-cy=ImpactPanel]').within(() => {
      cy.get('[data-cy=ImpactTile-plastic]').contains('5 kg');
      cy.get('[data-cy=ImpactTile-employees]').contains('7 people');
      cy.get('[data-cy=ImpactTile-machines]').should('not.exist');
      cy.contains('button', 'Per year').click();
      cy.contains('td', '10,003 USD');
      cy.contains('td', '28 people');
    });

    cy.step('Can remove visitor policy');
    cy.visit('/settings');
    cy.clearSettingVisitorPolicy();
    cy.saveSettingsForm();
    cy.visit(`u/${user.username}`);
    cy.get('[data-cy=tag-openToVisitors]').should('not.exist');
  });
});

describe('[Ambassador]', () => {
  it('[Beta testers have their own link to share]', () => {
    cy.step('A beta tester sees their link');
    cy.signIn(betaTester.email, betaTester.password);
    cy.visit('/settings/ambassador');
    cy.get('[data-cy=AmbassadorLink]')
      .invoke('text')
      .should('match', /\/support\?ref=[A-Z]+-[A-Z2-9]{4}$/)
      .as('link', { type: 'static' });
    cy.logout();

    cy.step('A member without the role is sent to their profile settings');
    cy.signIn(member.email, member.password);
    cy.visit('/settings/ambassador');
    cy.location('pathname').should('eq', '/settings/profile');
    cy.get('[data-cy=tab-Profile]').should('be.visible');
    cy.get('[data-cy=tab-Ambassador]').should('not.exist');
    cy.logout();

    cy.step('The beta tester has the same link next time');
    cy.signIn(betaTester.email, betaTester.password);
    cy.visit('/settings/ambassador');
    cy.get<string>('@link').then((link) => {
      cy.get('[data-cy=AmbassadorLink]').should('have.text', link);
    });
  });
});

describe('[Account subscription]', () => {
  const subscriptionStatus = {
    hasSubscription: true,
    subscription: { status: 'active', cancelAtPeriodEnd: false, cancelAt: null },
  };

  beforeEach(() => {
    cy.intercept('GET', '/api/stripe', { statusCode: 200, body: subscriptionStatus }).as(
      'subscriptionStatus',
    );
  });

  it('resets the Manage subscription button when the page is restored from bfcache', () => {
    cy.step('Sign in and open account settings');
    cy.signIn(settings_member_new.email, settings_member_new.password);

    cy.intercept('POST', '/api/stripe', (req) => {
      req.reply({ delay: 5000, body: { url: null } });
    }).as('portalSession');

    cy.visit('/settings/account');
    cy.wait('@subscriptionStatus');

    cy.step('Clicking Manage subscription shows the redirecting state');
    cy.get('[data-cy=manage-subscription]').should('contain', 'Manage subscription').click();
    cy.get('[data-cy=manage-subscription]')
      .should('contain', 'Redirecting…')
      .and('be.disabled');

    cy.step('Returning via the back/forward cache resets the button');
    cy.window().then((win) => {
      win.dispatchEvent(new win.PageTransitionEvent('pageshow', { persisted: true }));
    });
    cy.get('[data-cy=manage-subscription]')
      .should('contain', 'Manage subscription')
      .and('not.be.disabled');
  });
});

describe('[Supporter membership]', () => {
  it('[Supporter can plan a pause, keep their membership and manage it]', () => {
    cy.signIn(linkedSupporter.email, linkedSupporter.password);
    cy.visit('/settings/account');

    cy.step('Their membership shows as active');
    cy.contains('h2', 'Your supporter membership');
    cy.contains('Active');

    cy.step('Pausing asks first and then plans the pause for their renewal date');
    cy.get('[data-cy=pause-membership]').click();
    cy.contains('[data-slot=confirm-modal]', 'Pause your membership?')
      .contains('button', 'Pause membership')
      .click();
    cy.contains('Pause planned. Thanks for your support so far.');
    cy.contains('Pauses on');

    cy.step('Keeping their membership cancels the planned pause');
    cy.get('[data-cy=keep-membership]').click();
    cy.contains('Pause cancelled. Your membership stays active.');
    cy.contains('Active');
    cy.get('[data-cy=pause-membership]').should('exist');

    cy.step('Manage subscription opens the billing portal');
    cy.get('[data-cy=manage-subscription]').click();
    cy.location('pathname').should('eq', '/setup-email-preferences');
  });
});
