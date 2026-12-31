import { createClient } from '@supabase/supabase-js';
import { HTTPException } from 'hono/http-exception';
import { RemakeServiceServer } from 'src/services/remakeService.server';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { DBAdminRemake, DBProfile } from 'oa-shared';

const owner = { id: 1, roles: [] } as unknown as DBProfile;
const stranger = { id: 99, roles: [] } as unknown as DBProfile;
const admin = { id: 50, roles: ['admin'] } as unknown as DBProfile;
const editor = { id: 60, roles: ['editor'] } as unknown as DBProfile;

const dbRemake = {
  id: 7,
  created_at: '2026-07-11T10:00:00Z',
  modified_at: null,
  project_id: 1,
  created_by: owner.id,
  description: 'original',
  images: [{ id: 'img-1', path: 'projects/1/img-1.webp', fullPath: 'projects/1/img-1.webp' }],
  profile: { id: owner.id, username: 'owner', display_name: 'Owner', country: '', photo: null },
};

const dbAdminRemake = {
  id: 8,
  created_at: '2026-08-20T10:00:00Z',
  description: 'Made this at our local workshop.',
  images: [{ id: 'img-1', path: 'projects/1/img-1.webp', fullPath: 'projects/1/img-1.webp' }],
  project: { slug: 'plastic-bench', title: 'Plastic bench', deleted: null },
  profile: { username: 'owner', display_name: 'Owner' },
};

const validDto = {
  images: [{ id: 'img-1', path: 'projects/1/img-1.webp', fullPath: 'projects/1/img-1.webp' }],
  description: 'updated',
};

const buildClient = () => {
  const deleteEq = vi.fn().mockResolvedValue({ error: null });
  const insertSingle = vi.fn().mockResolvedValue({ data: dbRemake, error: null });
  const updateSingle = vi.fn().mockResolvedValue({ data: dbRemake, error: null });
  const selectSingle = vi.fn().mockResolvedValue({ data: dbRemake, error: null });

  const select = vi.fn().mockReturnValue({
    eq: vi.fn().mockReturnValue({
      single: selectSingle,
      order: vi.fn().mockResolvedValue({ data: [dbRemake], error: null }),
    }),
  });

  const client: any = {
    from: vi.fn().mockReturnValue({
      select,
      insert: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({ single: insertSingle }),
      }),
      update: vi.fn().mockReturnValue({
        eq: vi.fn().mockReturnValue({
          select: vi.fn().mockReturnValue({ single: updateSingle }),
        }),
      }),
      delete: vi.fn().mockReturnValue({ eq: deleteEq }),
    }),
    storage: {
      from: vi.fn().mockReturnValue({
        getPublicUrl: vi
          .fn()
          .mockReturnValue({ data: { publicUrl: 'http://localhost/img-1.webp' } }),
      }),
    },
  };

  return { client, deleteEq, insertSingle, updateSingle };
};

const buildListClient = (
  response: { status: number; body: unknown; contentRange?: string } = {
    status: 200,
    body: [dbAdminRemake],
    contentRange: '20-20/41',
  },
  unfilteredCount = 50,
) => {
  const requests: URL[] = [];
  const client = createClient('https://supabase.example', 'test-key', {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: async (input, init) => {
        const url = new URL(String(input));
        requests.push(url);

        if (init?.method === 'HEAD') {
          return new Response(null, {
            status: 200,
            headers: { 'Content-Range': `*/${unfilteredCount}` },
          });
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

describe('RemakeServiceServer', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.TENANT_ID = 'test-tenant';
  });

  describe('validation', () => {
    it('rejects a remake without images', async () => {
      const { client } = buildClient();
      const service = new RemakeServiceServer(client);

      await expect(service.create(1, owner, { images: [], description: null })).rejects.toThrow(
        HTTPException,
      );
      expect(client.from).not.toHaveBeenCalled();
    });

    it('rejects a remake with more than 10 images', async () => {
      const { client } = buildClient();
      const service = new RemakeServiceServer(client);
      const images = Array.from({ length: 11 }, (_, i) => ({
        id: `img-${i}`,
        path: `projects/1/img-${i}.webp`,
        fullPath: `projects/1/img-${i}.webp`,
      }));

      await expect(service.create(1, owner, { images, description: null })).rejects.toThrow(
        HTTPException,
      );
      expect(client.from).not.toHaveBeenCalled();
    });

    it('rejects images with non-string fields', async () => {
      const { client } = buildClient();
      const service = new RemakeServiceServer(client);
      const images = [
        { id: 'img-1', path: 'projects/1/img-1.webp', fullPath: { nested: 'payload' } },
      ] as never;

      await expect(service.create(1, owner, { images, description: null })).rejects.toThrow(
        HTTPException,
      );
      expect(client.from).not.toHaveBeenCalled();
    });

    it('rejects a non-string description', async () => {
      const { client } = buildClient();
      const service = new RemakeServiceServer(client);

      await expect(
        service.create(1, owner, { images: validDto.images, description: ['not', 'a', 'string'] as never }),
      ).rejects.toThrow(HTTPException);
      expect(client.from).not.toHaveBeenCalled();
    });

    it('rejects a description over 1000 characters', async () => {
      const { client } = buildClient();
      const service = new RemakeServiceServer(client);

      await expect(
        service.create(1, owner, { images: validDto.images, description: 'x'.repeat(1001) }),
      ).rejects.toThrow(HTTPException);
      expect(client.from).not.toHaveBeenCalled();
    });
  });

  describe('getAdminPage', () => {
    it('requests one page of remakes, newest first, with their project and creator', async () => {
      const { client, requests } = buildListClient();

      await new RemakeServiceServer(client).getAdminPage(2, 20);

      expect(requests[0].pathname).toBe('/rest/v1/remakes');
      expect(requests[0].searchParams.get('order')).toBe('created_at.desc,id.desc');
      expect(requests[0].searchParams.get('offset')).toBe('20');
      expect(requests[0].searchParams.get('limit')).toBe('20');
      expect(requests[0].searchParams.get('select')).toMatch(
        /project:projects\(slug,title,deleted\)[\s\S]*profile:profiles\(id,\.\.\.identities!inner\(username,display_name\)\)/,
      );
      expect(requests[0].searchParams.has('project.deleted')).toBe(false);
    });

    it('only requests remakes of published projects when deleted ones are hidden', async () => {
      const { client, requests } = buildListClient();

      await new RemakeServiceServer(client).getAdminPage(1, 20, ['published']);

      expect(requests[0].searchParams.get('select')).toContain('project:projects!inner(');
      expect(requests[0].searchParams.get('project.deleted')).toBe('not.is.true');
    });

    it('only requests remakes of deleted projects when only deleted is chosen', async () => {
      const { client, requests } = buildListClient();

      await new RemakeServiceServer(client).getAdminPage(1, 20, ['deleted']);

      expect(requests[0].searchParams.get('project.deleted')).toBe('eq.true');
    });

    it('maps each row and returns the filtered and unfiltered counts', async () => {
      const { client } = buildListClient();

      const result = await new RemakeServiceServer(client).getAdminPage(2, 20);

      expect(result.totalCount).toBe(41);
      expect(result.unfilteredCount).toBe(50);
      expect(result.remakes[0]).toMatchObject({
        id: 8,
        createdAt: new Date('2026-08-20T10:00:00Z'),
        description: 'Made this at our local workshop.',
        imageUrl: 'https://supabase.example/storage/v1/object/public/test-tenant/projects/1/img-1.webp',
        project: { slug: 'plastic-bench', title: 'Plastic bench', deleted: false },
        author: { username: 'owner', displayName: 'Owner' },
      });
    });

    it('leaves the image url empty when a remake has no images', async () => {
      const { client } = buildListClient({
        status: 200,
        body: [{ ...dbAdminRemake, images: [] }],
        contentRange: '0-0/1',
      });

      const { remakes } = await new RemakeServiceServer(client).getAdminPage(1, 20);

      expect(remakes[0].imageUrl).toBeNull();
    });

    it('preserves remakes with unavailable joined projects or profiles', async () => {
      const { client } = buildListClient({
        status: 200,
        body: [
          { ...dbAdminRemake, id: 2, project: null },
          { ...dbAdminRemake, id: 1, profile: null },
        ],
        contentRange: '0-1/2',
      });

      const { remakes } = await new RemakeServiceServer(client).getAdminPage(1, 20);

      expect(remakes[0]).toMatchObject({ id: 2, project: null, author: { username: 'owner' } });
      expect(remakes[1]).toMatchObject({ id: 1, project: { slug: 'plastic-bench' }, author: null });
    });

    it('returns an empty page when the page is past the last one', async () => {
      const { client } = buildListClient({
        status: 416,
        body: { code: 'PGRST103', message: 'Requested range not satisfiable' },
      });

      await expect(new RemakeServiceServer(client).getAdminPage(99, 20)).resolves.toEqual({
        remakes: [],
        totalCount: 0,
        unfilteredCount: 50,
      });
    });

    it('throws when the query fails', async () => {
      const { client } = buildListClient({
        status: 403,
        body: { code: '42501', message: 'permission denied' },
      });

      await expect(new RemakeServiceServer(client).getAdminPage(1, 20)).rejects.toMatchObject({
        code: '42501',
      });
    });
  });

  describe('authorization', () => {
    it('forbids a non-owner from updating', async () => {
      const { client } = buildClient();
      const service = new RemakeServiceServer(client);

      await expect(service.update(7, 1, stranger, validDto)).rejects.toThrow(HTTPException);
    });

    it('forbids a non-owner from deleting', async () => {
      const { client, deleteEq } = buildClient();
      const service = new RemakeServiceServer(client);

      await expect(service.remove(7, 1, stranger)).rejects.toThrow(HTTPException);
      expect(deleteEq).not.toHaveBeenCalled();
    });

    it('allows the owner to delete', async () => {
      const { client, deleteEq } = buildClient();
      const service = new RemakeServiceServer(client);

      await service.remove(7, 1, owner);
      expect(deleteEq).toHaveBeenCalledWith('id', 7);
    });

    it('allows an admin to delete', async () => {
      const { client, deleteEq } = buildClient();
      const service = new RemakeServiceServer(client);

      await service.remove(7, 1, admin);
      expect(deleteEq).toHaveBeenCalledWith('id', 7);
    });

    it('allows an editor to update', async () => {
      const { client } = buildClient();
      const service = new RemakeServiceServer(client);

      const result = await service.update(7, 1, editor, validDto);
      expect(result.id).toBe(dbRemake.id);
    });

    it('rejects a remake id that belongs to another project', async () => {
      const { client, deleteEq } = buildClient();
      const service = new RemakeServiceServer(client);

      await expect(service.remove(7, 2, owner)).rejects.toThrow(HTTPException);
      expect(deleteEq).not.toHaveBeenCalled();
    });
  });

  describe('persistence', () => {
    it('throws when the insert returns no record and no error', async () => {
      const { client, insertSingle } = buildClient();
      insertSingle.mockResolvedValue({ data: null, error: null });
      const service = new RemakeServiceServer(client);

      await expect(service.create(1, owner, validDto)).rejects.toThrow(
        'Remake creation returned no record',
      );
    });

    it('throws when the update returns no record and no error', async () => {
      const { client, updateSingle } = buildClient();
      updateSingle.mockResolvedValue({ data: null, error: null });
      const service = new RemakeServiceServer(client);

      await expect(service.update(7, 1, owner, validDto)).rejects.toThrow(
        'Remake update returned no record',
      );
    });
  });
});
