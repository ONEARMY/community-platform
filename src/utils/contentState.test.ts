import { describe, expect, it } from 'vitest';
import {
  CONTENT_STATES,
  contentStateQuery,
  getContentState,
  PROJECT_STATES,
  parseStates,
} from './contentState';

const params = (query: string) => new URLSearchParams(query);

describe('parseStates', () => {
  it('shows published content by default', () => {
    expect(parseStates(params(''))).toEqual(['published']);
  });

  it('reads several states in their usual order', () => {
    expect(parseStates(params('state=deleted,published'))).toEqual(['published', 'deleted']);
  });

  it('reads all as every state', () => {
    expect(parseStates(params('state=all'))).toEqual([...CONTENT_STATES]);
  });

  it('ignores unknown states', () => {
    expect(parseStates(params('state=draft,archived'))).toEqual(['draft']);
  });

  it('falls back to the default when no state is known', () => {
    expect(parseStates(params('state=archived'))).toEqual(['published']);
    expect(parseStates(params('state='))).toEqual(['published']);
  });

  it('only allows the given states', () => {
    expect(parseStates(params('state=draft,deleted'), PROJECT_STATES)).toEqual(['deleted']);
    expect(parseStates(params('state=all'), PROJECT_STATES)).toEqual([...PROJECT_STATES]);
  });
});

describe('getContentState', () => {
  it.each([
    { isDraft: false, deleted: false, state: 'published' },
    { isDraft: null, deleted: null, state: 'published' },
    { isDraft: true, deleted: false, state: 'draft' },
    { isDraft: false, deleted: true, state: 'deleted' },
    { isDraft: true, deleted: true, state: 'deleted' },
  ])('treats draft $isDraft and deleted $deleted as $state', ({ isDraft, deleted, state }) => {
    expect(getContentState({ isDraft, deleted })).toBe(state);
  });
});

describe('contentStateQuery', () => {
  it('does not filter when every state is chosen', () => {
    expect(contentStateQuery(CONTENT_STATES)).toBeNull();
  });

  it('treats missing draft and deleted values as false', () => {
    expect(contentStateQuery(['published'])).toBe(
      'and(is_draft.not.is.true,deleted.not.is.true)',
    );
  });

  it('counts deleted drafts as deleted, not draft', () => {
    expect(contentStateQuery(['draft'])).toBe('and(is_draft.is.true,deleted.not.is.true)');
    expect(contentStateQuery(['deleted'])).toBe('deleted.is.true');
  });

  it('combines several states', () => {
    expect(contentStateQuery(['draft', 'deleted'])).toBe(
      'and(is_draft.is.true,deleted.not.is.true),deleted.is.true',
    );
  });
});
