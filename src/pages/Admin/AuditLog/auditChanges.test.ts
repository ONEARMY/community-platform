import { describe, expect, it } from 'vitest';
import { formatAuditChanges, profileTypeIds } from './auditChanges';

describe('formatAuditChanges', () => {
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
      { field: 'Status', from: 'Accepted', to: 'None' },
      { field: 'Feedback', from: 'Add a photo', to: 'None' },
      { field: 'Type', from: 'Workspace', to: 'Member' },
      { field: 'Roles', from: 'None', to: 'admin, editor' },
    ]);
  });

  it('falls back to the id for a deleted profile type', () => {
    const [change] = formatAuditChanges({ profile_type: { old: 9, new: 1 } }, { 1: 'Member' });

    expect(change).toEqual({ field: 'Type', from: 'Type 9', to: 'Member' });
  });
});

describe('profileTypeIds', () => {
  it('returns the type ids a change refers to', () => {
    expect(profileTypeIds({ profile_type: { old: 4, new: 1 } })).toEqual([4, 1]);
    expect(profileTypeIds({ moderation: { old: 'accepted', new: 'rejected' } })).toEqual([]);
  });
});
