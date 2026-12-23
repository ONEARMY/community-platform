import { UserRole } from 'oa-shared';
import { MOCK_DATA } from '../../data';
import { getTenantUser } from '../../utils/TestUtils';

const admin = getTenantUser(MOCK_DATA.users.admin);
const { subscriber, linked_supporter, paused_member } = MOCK_DATA.users;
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
});
