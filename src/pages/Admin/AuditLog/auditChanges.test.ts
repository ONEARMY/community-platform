import { describe, expect, it } from 'vitest';
import { formatAuditChanges, profileTypeIds } from './auditChanges';

describe('formatAuditChanges', () => {
  it('labels a ban and lists what was deleted', () => {
    const changes = formatAuditChanges(
      {
        account: { old: 'Active', new: 'Banned' },
        deleted: { old: null, new: ['Projects', 'Profile'] },
      },
      {},
    );

    expect(changes).toEqual([
      {
        field: 'Account',
        from: { text: 'Active', status: null },
        to: { text: 'Banned', status: null },
      },
      {
        field: 'Deleted',
        from: { text: null, status: null },
        to: { text: 'Projects, Profile', status: null },
      },
    ]);
  });

  it('names each field and shows readable values', () => {
    const changes = formatAuditChanges(
      {
        moderation: { old: 'accepted', new: null },
        moderation_feedback: { old: 'Add a photo', new: null },
        profile_type: { old: 4, new: 1 },
        roles: { old: [], new: ['admin', 'editor'] },
      },
      { 1: 'Member', 4: 'Workspace' },
    );

    expect(changes).toEqual([
      {
        field: 'Status',
        from: { text: 'Accepted', status: 'accepted' },
        to: { text: null, status: null },
      },
      {
        field: 'Feedback',
        from: { text: 'Add a photo', status: null },
        to: { text: null, status: null },
      },
      {
        field: 'Type',
        from: { text: 'Workspace', status: null },
        to: { text: 'Member', status: null },
      },
      {
        field: 'Roles',
        from: { text: null, status: null },
        to: { text: 'admin, editor', status: null },
      },
    ]);
  });

  it('falls back to the id for a deleted profile type', () => {
    const [change] = formatAuditChanges({ profile_type: { old: 9, new: 1 } }, { 1: 'Member' });

    expect(change.from.text).toBe('Type 9');
  });
});

describe('profileTypeIds', () => {
  it('returns the type ids a change refers to', () => {
    expect(profileTypeIds({ profile_type: { old: 4, new: 1 } })).toEqual([4, 1]);
    expect(profileTypeIds({ moderation: { old: 'accepted', new: 'rejected' } })).toEqual([]);
  });
});
