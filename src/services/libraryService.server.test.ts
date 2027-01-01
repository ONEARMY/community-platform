import { createClient } from '@supabase/supabase-js';
import { LibraryServiceServer } from 'src/services/libraryService.server';
import { describe, expect, it } from 'vitest';

import type { DBAdminProject, DBProject } from 'oa-shared';

const dbAdminProject: DBAdminProject = {
  id: 4,
  created_at: '2026-08-19T10:00:00Z',
  title: 'Plastic bench',
  slug: 'plastic-bench',
  difficulty_level: 'medium',
  moderation: 'accepted',
  is_draft: null,
  published_at: '2026-08-20T10:00:00Z',
  comment_count: 3,
  total_views: 120,
  deleted: null,
  profile: { id: 2, username: 'owner', display_name: 'Owner' },
  category: { name: 'Furniture' },
  steps: [{ count: 5 }],
  remakes: [{ count: 2 }],
};

const buildClient = (
  response: { status: number; body: unknown; contentRange?: string } = {
    status: 200,
    body: [dbAdminProject],
    contentRange: '20-20/41',
  },
) => {
  const requests: URL[] = [];
  const client = createClient('https://supabase.example', 'test-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input, init) => {
        requests.push(new URL(String(input)));

        if (init?.method === 'HEAD') {
          return new Response(null, { status: 200, headers: { 'Content-Range': '*/50' } });
        }

        return new Response(JSON.stringify(response.body), {
          status: response.status,
          headers: {
            'Content-Type': 'application/json',
            ...(response.contentRange ? { 'Content-Range': response.contentRange } : {}),
          },
        });
      },
    },
  });

  return { client, requests };
};

describe('LibraryServiceServer.getAdminPage', () => {
  it('requests one page of projects, newest first, with their counts', async () => {
    const { client, requests } = buildClient();

    await new LibraryServiceServer(client).getAdminPage(2, 20);

    expect(requests).toHaveLength(2);
    expect(requests[0].pathname).toBe('/rest/v1/projects');
    expect(requests[0].searchParams.get('order')).toBe('created_at.desc,id.desc');
    expect(requests[0].searchParams.get('offset')).toBe('20');
    expect(requests[0].searchParams.get('limit')).toBe('20');
    expect(requests[0].searchParams.get('select')).toMatch(
      /profile:profiles\(id,username,display_name\)[\s\S]*category:categories\(name\)[\s\S]*steps:project_steps\(count\)[\s\S]*remakes\(count\)/,
    );
  });

  it('requests projects with the given status in every state', async () => {
    const { client, requests } = buildClient();

    await new LibraryServiceServer(client).getAdminPage(1, 20, {
      moderation: 'awaiting-moderation',
    });

    expect(requests[0].searchParams.get('moderation')).toBe('eq.awaiting-moderation');
    expect(requests[0].searchParams.has('or')).toBe(false);
    expect(requests[1].searchParams.has('moderation')).toBe(false);
  });

  it('requests every project when no status or state is given', async () => {
    const { client, requests } = buildClient();

    await new LibraryServiceServer(client).getAdminPage(1, 20);

    expect(requests[0].searchParams.has('moderation')).toBe(false);
    expect(requests[0].searchParams.has('or')).toBe(false);
  });

  it.each([
    {
      states: ['published'] as const,
      filter: '(and(is_draft.not.is.true,deleted.not.is.true))',
    },
    {
      states: ['draft'] as const,
      filter: '(and(is_draft.is.true,deleted.not.is.true))',
    },
    {
      states: ['published', 'deleted'] as const,
      filter: '(and(is_draft.not.is.true,deleted.not.is.true),deleted.is.true)',
    },
  ])('filters projects by state $states', async ({ states, filter }) => {
    const { client, requests } = buildClient();

    await new LibraryServiceServer(client).getAdminPage(1, 20, { states });

    expect(requests[0].searchParams.get('or')).toBe(filter);
    expect(requests[1].searchParams.has('or')).toBe(false);
  });

  it('filters projects by category', async () => {
    const { client, requests } = buildClient();

    await new LibraryServiceServer(client).getAdminPage(1, 20, { categoryId: 12 });

    expect(requests[0].searchParams.get('category')).toBe('eq.12');
    expect(requests[1].searchParams.has('category')).toBe(false);
  });

  it('maps each row and returns the total count', async () => {
    const { client } = buildClient();

    const { projects, totalCount, unfilteredCount } = await new LibraryServiceServer(
      client,
    ).getAdminPage(2, 20);

    expect(totalCount).toBe(41);
    expect(unfilteredCount).toBe(50);
    expect(projects).toHaveLength(1);
    expect(projects[0]).toMatchObject({
      id: 4,
      title: 'Plastic bench',
      slug: 'plastic-bench',
      author: { id: 2, username: 'owner', displayName: 'Owner' },
      category: 'Furniture',
      difficultyLevel: 'medium',
      moderation: 'accepted',
      isDraft: false,
      publishedAt: new Date('2026-08-20T10:00:00Z'),
      commentCount: 3,
      totalViews: 120,
      stepCount: 5,
      remakeCount: 2,
      deleted: false,
    });
  });

  it('keeps projects whose author or category is unavailable', async () => {
    const { client } = buildClient({
      status: 200,
      body: [{ ...dbAdminProject, profile: null, category: null, steps: [], remakes: [] }],
      contentRange: '0-0/1',
    });

    const { projects } = await new LibraryServiceServer(client).getAdminPage(1, 20);

    expect(projects[0]).toMatchObject({
      author: null,
      category: null,
      stepCount: 0,
      remakeCount: 0,
    });
  });

  it('returns an empty page when the page is past the last one', async () => {
    const { client } = buildClient({
      status: 416,
      body: { code: 'PGRST103', message: 'Requested range not satisfiable' },
    });

    await expect(new LibraryServiceServer(client).getAdminPage(99, 20)).resolves.toEqual({
      projects: [],
      totalCount: 0,
      unfilteredCount: 50,
    });
  });

  it('throws when the query fails', async () => {
    const { client } = buildClient({
      status: 403,
      body: { code: '42501', message: 'permission denied' },
    });

    await expect(new LibraryServiceServer(client).getAdminPage(1, 20)).rejects.toMatchObject({
      code: '42501',
    });
  });
});

describe('LibraryServiceServer project permissions', () => {
  const admin = { id: 2, username: 'admin', roles: ['admin'] };
  const owner = { id: 1, username: 'owner', roles: [] };
  const member = { id: 3, username: 'member', roles: [] };
  const project = { id: 4, created_by: 1, author: { id: 1, username: 'owner' } } as DBProject;

  it.each([admin, owner, member])('throws for a missing project for $username', async (profile) => {
    const { client } = buildClient({
      status: 406,
      body: { code: 'PGRST116', message: 'No rows found' },
    });
    const service = new LibraryServiceServer(client);

    await expect(
      service.isAllowedToEditProject(null as unknown as DBProject, profile),
    ).rejects.toThrow('Project not found');
    await expect(
      service.isAllowedToEditProject(undefined as unknown as DBProject, profile),
    ).rejects.toThrow('Project not found');
    await expect(service.isAllowedToEditProjectById(999, profile)).rejects.toThrow(
      'Project not found',
    );
  });

  it('allows the owner and admins to edit an existing project and denies other members', async () => {
    const { client } = buildClient({ status: 200, body: project });
    const service = new LibraryServiceServer(client);

    await expect(service.isAllowedToEditProjectById(4, owner)).resolves.toBe(true);
    await expect(service.isAllowedToEditProjectById(4, admin)).resolves.toBe(true);
    await expect(service.isAllowedToEditProjectById(4, member)).resolves.toBe(false);
  });
});
