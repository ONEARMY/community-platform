import { UserRole } from 'oa-shared';
import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const sender = getTenantUser(MOCK_DATA.organisations.accepted);
const receiver = MOCK_DATA.users.settings_workplace_empty;
const { subscriber, linked_supporter, member_one, paused_member } = MOCK_DATA.users;
const teamRoles: string[] = [UserRole.ADMIN, UserRole.BETA_TESTER, UserRole.EDITOR, UserRole.MODERATOR];

const usersWithProfile = Object.values(MOCK_DATA.users).filter((user) => !user.withoutProfile);
const accounts = [...usersWithProfile, ...Object.values(MOCK_DATA.organisations)];

const coreTeam = accounts.filter(({ roles }) => roles?.some((role) => teamRoles.includes(role)));
const members = [subscriber, linked_supporter, paused_member];
const community = accounts.filter(
  (account) =>
    !coreTeam.includes(account) && !members.some(({ username }) => username === account.username),
);
const activeCommunity = community.filter(({ profileType }) => profileType !== 'member');
const casualCommunity = community.filter(({ profileType }) => profileType === 'member');

const ninetyDaysAgo = Date.now() - 90 * 24 * 60 * 60 * 1000;
const newCasualAccounts = casualCommunity.filter(
  ({ createdAt }) => !createdAt || createdAt.getTime() > ninetyDaysAgo,
);

const countRole = (role: UserRole) => coreTeam.filter(({ roles }) => roles?.includes(role)).length;

describe('[Admin - Audience]', () => {
  it('[Admin sees which segment every account is in]', () => {
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/audience');
    cy.contains('h1', 'Audience');
    cy.contains('h2', `All ${accounts.length} accounts`);

    cy.step('Each segment shows how many accounts are in it');
    cy.expectSegment('Core team', coreTeam.length);
    cy.expectSegment('Members', members.length);
    cy.expectSegment('Active community', activeCommunity.length);
    cy.expectSegment('Casual community', casualCommunity.length);

    cy.step('Choosing a segment explains who is in it');
    cy.contains('Rule 3 of 4');
    cy.selectSegment('Members');
    cy.contains('Rule 2 of 4');
    cy.contains('Stripe subscription active or paused, or holds the PRO badge.');
  });

  it('[Admin sees what each segment is doing]', () => {
    cy.step('A quiet workspace sends a message to another workspace');
    cy.signIn(sender.email, sender.password);
    cy.visit(`/u/${receiver.username}`);
    cy.sendMessage('Hi! Could we visit next month to see how you sort and shred your plastic?');
    cy.expectToast("Message sent. We've emailed it to them.");

    cy.step('The workspace also writes to a member who has never been active');
    cy.visit(`/u/${member_one.username}`);
    cy.sendMessage('Welcome! Would you like to come to our next sorting day?');
    cy.expectToast("Message sent. We've emailed it to them.");
    cy.logout();

    cy.step('Active community shows the sender is no longer quiet');
    cy.signIn(admin.email, admin.password);
    cy.visit('/admin/audience');
    cy.contains('h3', 'How active is each profile type?');
    cy.expectSegmentBar('Member profile, active in 90 days', 0);
    cy.expectSegmentBar('Another profile type', activeCommunity.length);
    cy.expectSegmentStat('Contributors', 0);
    cy.expectSegmentStat('Other actions only', 1);
    cy.expectSegmentStat('Quiet spaces', activeCommunity.length - 1);

    cy.step('Active community shows who sent and received messages');
    cy.expectSegmentStat('Sent a message', 1);
    cy.expectSegmentStat('Received a message', 1);
    cy.expectSegmentStat('Both sent and received', 0);

    cy.step('Casual community shows who could come back');
    cy.selectSegment('Casual community');
    cy.contains('h3', 'About this group');
    cy.expectSegmentBar('Over 12 months ago', 0);
    cy.expectSegmentBar('Never', casualCommunity.length);
    cy.expectSegmentStat('Visited recently', 0);
    cy.expectSegmentStat('Signed up recently', newCasualAccounts.length);
    cy.expectSegmentStat('Were active before', 0);
    cy.expectSegmentStat('Get our emails', casualCommunity.length);

    cy.step('Casual community shows who received a message');
    cy.expectSegmentStat('Sent a message', 0);
    cy.expectSegmentStat('Received a message', 1);

    cy.step('Members shows their status, tier and sign-up');
    cy.selectSegment('Members');
    cy.contains('h3', 'Have they finished signing up?');
    cy.expectSegmentBar('Active', members.length - 1);
    cy.expectSegmentBar('Paused', 1);
    cy.expectSegmentBar('PRO', members.length - 1);
    cy.expectSegmentStat('Sign-up complete', members.length);
    cy.expectSegmentStat('No username yet', 0);

    cy.step('Core team shows each role and when each person was last active');
    cy.selectSegment('Core team');
    cy.contains('h3', 'Core team accounts');
    cy.expectSegmentBar('Admin', countRole(UserRole.ADMIN));
    cy.expectSegmentBar('Beta tester', countRole(UserRole.BETA_TESTER));
    cy.expectSegmentRow(MOCK_DATA.users.event_reader.displayName, ['Beta tester', 'Never']);
  });
});
