import { MOCK_DATA } from '../../../data';
import { generateAlphaNumeric, getTenantUser } from '../../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const { subscriber: badgeHolder, member_one: member } = MOCK_DATA.users;
const { accepted } = MOCK_DATA.organisations;

const editProfile = (username: string) => {
  cy.visit(`/admin/profiles?q=${username}`);
  cy.adminRowAction('Edit', `@${username}`);
};

const viewNotifications = ({ username, displayName }: { username: string; displayName: string }) => {
  cy.visit(`/admin/profiles?q=${username}`);
  cy.openUserPanel(`@${username}`, displayName);
  cy.openDialogTab('Notifications');
};

describe('[Admin - Audience - Profiles]', () => {
  it('[Admin finds, edits and bans people]', () => {
    const randomId = generateAlphaNumeric(6).toLowerCase();
    const newsTitle = `${randomId} news for PRO`;
    const newName = `Maker ${randomId}`;

    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/profiles');
    cy.contains('h1', 'Profiles');

    cy.step('Searching by username finds the profile');
    cy.get('[aria-label="Search profiles"]').type(`${accepted.username}{enter}`);
    cy.contains('tr', accepted.displayName);
    cy.contains('tr', admin.email).should('not.exist');

    cy.step('The name opens the panel, which links to the live profile');
    cy.openUserPanel(`@${accepted.username}`, accepted.displayName);
    cy.contains('a', 'See live profile').click();
    cy.location('pathname').should('eq', `/u/${accepted.username}`);

    cy.step('A username that is taken shows an error');
    editProfile(member.username);
    cy.typeInDialog('Username', admin.username);
    cy.saveDialog();
    cy.expectFormError('Username is already taken');
    cy.expectFieldError('Username');

    cy.step('A username with invalid characters shows an error');
    cy.typeInDialog('Username', 'not valid!');
    cy.saveDialog();
    cy.expectFormError('Username contains invalid characters');
    cy.closeDialog();

    cy.step('A changed name shows in the list and on the live profile');
    editProfile(member.username);
    cy.typeInDialog('Display name', newName);
    cy.saveDialog();
    cy.expectToast('Profile saved');
    cy.closeDialog();
    cy.openUserPanel(`@${member.username}`, newName);
    cy.contains('a', 'See live profile').click();
    cy.location('pathname').should('eq', `/u/${member.username}`);
    cy.contains(newName).should('be.visible');
    cy.contains(member.about!).should('be.visible');

    cy.step("A space's visitor policy shows on its live profile");
    editProfile(accepted.username);
    cy.openDialogTab('Space');
    cy.selectDialogOption('Visitor policy', 'Open to visitors');
    cy.typeInDialog('Visitor details', `Ring the bell ${randomId}`);
    cy.saveDialog();
    cy.expectToast('Profile saved');
    cy.visit(`/u/${accepted.username}`);
    cy.contains('Open to visitors').should('be.visible');

    cy.step('Changing a role asks for confirmation');
    editProfile(accepted.username);
    cy.openDialogTab('Access');
    cy.toggleDialogCheckbox('Moderator');
    cy.saveDialog();
    cy.contains(`Change ${accepted.displayName}'s roles?`);
    cy.confirmDialog();
    cy.expectToast('Profile saved');
    cy.closeDialog();
    cy.contains('tr', accepted.displayName).should('contain', 'moderator');

    cy.step('The audit log shows who changed the role');
    cy.visit('/admin/audit-log');
    cy.contains('tr', accepted.displayName)
      .should('contain', 'moderator')
      .contains('button', admin.displayName!);

    cy.step('Someone with a protected role cannot be banned');
    editProfile(accepted.username);
    cy.openDialogTab('Access');
    cy.contains('button', 'Ban user').should('have.attr', 'aria-disabled', 'true');

    cy.step('Admins cannot ban themselves');
    editProfile(admin.username);
    cy.openDialogTab('Access');
    cy.contains('button', 'Ban user').should('have.attr', 'aria-disabled', 'true');

    cy.step('Admin publishes news for PRO members only');
    cy.visit('/news/create');
    cy.get('[data-cy=field-title]', { timeout: 20000 }).clear().type(newsTitle).blur({ force: true });
    cy.get('[data-cy=heroImage-upload]')
      .find(':file')
      .selectFile('src/fixtures/images/howto-step-pic1.jpg', { force: true });
    cy.addToRichTextField('Only PRO members get this.');
    cy.contains('button', 'Members only').click();
    cy.contains('label', 'Supporter').click();
    cy.contains('label', 'PRO').find('[role=checkbox]').should('have.attr', 'aria-checked', 'true');
    cy.contains('button', 'No email').click();
    cy.get('[data-cy=existingHeroImage]').should('exist');
    cy.get('[data-cy=submit]').click();
    cy.expectToast('News published');
    cy.openToastLink('View news');
    cy.contains('h1', newsTitle);

    cy.step('It shows in the log of someone it notified');
    viewNotifications(badgeHolder);
    cy.contains('tr', newsTitle).should('contain', 'No');

    cy.step("It doesn't show for someone it didn't notify");
    viewNotifications({ username: member.username, displayName: newName });
    cy.contains('No news notifications yet.');

    cy.step('Deleted news stays in the log without a link');
    viewNotifications(badgeHolder);
    cy.contains('a', newsTitle).click();
    cy.get('[data-cy=edit]').click();
    cy.get('[data-cy=delete]').click();
    cy.confirmDialog();
    cy.location('pathname').should('eq', '/news');
    viewNotifications(badgeHolder);
    cy.contains('tr', `${newsTitle} (deleted)`).find('a').should('not.exist');

    cy.step('After a ban, the admin stays on the list and it updates');
    editProfile(member.username);
    cy.openDialogTab('Access');
    cy.contains('button', 'Ban user').click();
    cy.contains("I understand this can't be undone").click();
    cy.confirmDialog();
    cy.expectToast('User banned successfully');
    cy.location('pathname').should('eq', '/admin/profiles');
    cy.contains('No profiles found.');

    cy.step('The audit log keeps the name of a banned and deleted member');
    cy.visit(`/admin/audit-log?q=${member.username}`);
    cy.contains('tr', 'Banned')
      .should('contain', newName)
      .within(() => {
        cy.contains('button', newName).should('not.exist');
        cy.contains('button', admin.displayName!);
      });
  });
});
