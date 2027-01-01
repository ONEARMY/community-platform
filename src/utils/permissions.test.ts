import { UserRole } from 'oa-shared';
import { describe, expect, it } from 'vitest';
import * as p from './permissions';

const user = (id: number, roles: UserRole[] = []) => ({
  id,
  username: 'user-' + id,
  roles,
});

const cases = [
  { name: 'author', user: user(1) },
  { name: 'another member', user: user(2) },
  ...Object.values(UserRole).map((role) => ({ name: role, user: user(2, [role]) })),
  { name: 'logged-out visitor', user: null },
] as const;

type TestUser = (typeof cases)[number]['user'] | { id?: number; username?: string | null; roles?: string[] | null };

type TestContent = {
  created_by?: number | null;
  author?: { id: number; username?: string } | null;
  createdBy?: { id: number; username?: string } | null;
  collaborators?: string[] | { username: string | null }[];
  collaboratorsUsernames?: string[];
};

const dbContent: TestContent = { created_by: 1, author: { id: 1 }, collaborators: ['collaborator'] };
const clientContent: TestContent = {
  createdBy: { id: 1 },
  author: { id: 1 },
  collaborators: [{ username: 'collaborator' }],
};

type Check = (user: TestUser, content: TestContent) => boolean;

const ownedRules: { name: string; check: Check; allowed: string[] }[] = [
  { name: 'canEditQuestion', check: p.canEditQuestion, allowed: ['admin', 'editor', 'moderator'] },
  { name: 'canDeleteQuestion', check: p.canDeleteQuestion, allowed: ['admin', 'editor', 'moderator'] },
  { name: 'canAcceptQuestionAnswer', check: p.canAcceptQuestionAnswer, allowed: ['admin'] },
  { name: 'canEditResearch', check: p.canEditResearch, allowed: ['admin'] },
  { name: 'canDeleteResearch', check: p.canDeleteResearch, allowed: ['admin'] },
  { name: 'canEditNews', check: p.canEditNews, allowed: ['admin', 'editor'] },
  { name: 'canDeleteNews', check: p.canDeleteNews, allowed: ['admin', 'editor'] },
  { name: 'canEditProject', check: p.canEditProject, allowed: ['admin'] },
  { name: 'canDeleteProject', check: p.canDeleteProject, allowed: ['admin'] },
  { name: 'canEditRemake', check: p.canEditRemake, allowed: ['admin', 'editor'] },
  { name: 'canDeleteRemake', check: p.canDeleteRemake, allowed: ['admin', 'editor'] },
  { name: 'canEditComment', check: p.canEditComment, allowed: ['admin'] },
  { name: 'canDeleteComment', check: p.canDeleteComment, allowed: ['admin'] },
];

describe.each(ownedRules)('$name', ({ check, allowed }) => {
  it.each(cases)('$name', ({ name, user }) => {
    const expected = name === 'author' || (allowed as readonly string[]).includes(name);
    expect(check(user, dbContent)).toBe(expected);
    expect(check(user, clientContent)).toBe(expected);
  });

  it('does not grant access based on a matching username', () => {
    const other = { id: 2, username: 'user-1', roles: [] };
    const content = {
      created_by: 1,
      createdBy: { id: 1, username: 'user-1' },
      author: { id: 1, username: 'user-1' },
    };
    expect(check(other, content)).toBe(false);
  });

  it('does not treat missing ids as ownership', () => {
    expect(check({ id: undefined, username: null, roles: null }, {})).toBe(false);
    expect(check(null, { created_by: null })).toBe(false);
  });
});

describe('research collaborators', () => {
  const collaborator = { id: 3, username: 'collaborator', roles: [] };

  it('allows collaborators to edit database and client research', () => {
    expect(p.canEditResearch(collaborator, dbContent)).toBe(true);
    expect(p.canEditResearch(collaborator, clientContent)).toBe(true);
    expect(
      p.canEditResearch(collaborator, {
        author: { id: 1 },
        collaborators: [],
        collaboratorsUsernames: ['collaborator'],
      }),
    ).toBe(true);
  });

  it('does not allow collaborators to delete research', () => {
    expect(p.canDeleteResearch(collaborator, dbContent)).toBe(false);
    expect(p.canDeleteResearch(collaborator, clientContent)).toBe(false);
  });

  it('does not treat a user without a username as a collaborator', () => {
    expect(
      p.canEditResearch(
        { id: 3, username: null, roles: [] },
        { created_by: 1, collaborators: [''] },
      ),
    ).toBe(false);
  });
});

const roleRules = [
  { name: 'canCreateNews', check: p.canCreateNews, allowed: ['admin', 'editor'] },
  {
    name: 'canReadRestrictedNews',
    check: p.canReadRestrictedNews,
    allowed: ['admin', 'editor', 'moderator'],
  },
  { name: 'canViewPollDetails', check: p.canViewPollDetails, allowed: ['admin', 'editor'] },
  { name: 'canModerateBans', check: p.canModerateBans, allowed: ['admin', 'moderator'] },
] as const;

describe.each(roleRules)('$name', ({ check, allowed }) => {
  it.each(cases)('$name', ({ user }) => {
    const actor = user && { ...user, id: 1 };
    const expected = !!user && user.roles.some((role) => (allowed as readonly string[]).includes(role));
    expect(check(user)).toBe(expected);
    expect(check(actor)).toBe(expected);
  });
});

describe('canCreateResearch', () => {
  it.each(cases)('$name', ({ name, user }) => {
    expect(p.canCreateResearch(user, [UserRole.RESEARCH_CREATOR])).toBe(
      name === 'admin' || name === 'research_creator',
    );
    expect(p.canCreateResearch(user, [UserRole.EDITOR])).toBe(name === 'admin' || name === 'editor');
    expect(p.canCreateResearch(user, [])).toBe(!!user);
    expect(p.canCreateResearch(user, null)).toBe(!!user);
    expect(p.canCreateResearch(user)).toBe(!!user);
  });
});

describe('banning', () => {
  it.each(cases)('actor: $name', ({ name, user }) => {
    const target = { id: 1, username: 'target', roles: [] };
    expect(p.canBanUser(user, target)).toBe(name === 'admin' || name === 'moderator');
  });

  it.each(cases)('target: $name', ({ name, user: target }) => {
    const protectedRole = ['admin', 'editor', 'moderator', 'research_creator'].includes(name);
    const otherTarget = target && { ...target, id: 10 };
    expect(p.isProtectedFromBan(otherTarget)).toBe(protectedRole);
    expect(p.canBanUser(user(1), otherTarget)).toBe(false);
    expect(p.canBanUser(user(3, [UserRole.ADMIN]), otherTarget)).toBe(
      !!otherTarget && !protectedRole,
    );
    expect(p.canBanUser(user(3, [UserRole.MODERATOR]), otherTarget)).toBe(
      !!otherTarget && !protectedRole,
    );
  });

  it('does not allow anyone to ban themselves', () => {
    expect(p.canBanUser(user(1, [UserRole.ADMIN]), user(1))).toBe(false);
    expect(p.canBanUser(user(1, [UserRole.MODERATOR]), user(1))).toBe(false);
  });
});
