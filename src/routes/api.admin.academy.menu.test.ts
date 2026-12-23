import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';
import { conflictError } from 'src/utils/httpException';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { action } from './api.admin.academy.menu';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/academyService.server');

const menuModifiedAt = '2026-12-23T10:00:00.123456+00:00';
const items = [{ page_id: 1, level: 1 }];
const saveMenu = vi.fn();

const request = (method: string, body: object) =>
  action({
    request: new Request('http://localhost/api/admin/academy/menu', {
      method,
      body: JSON.stringify(body),
    }),
    params: {},
    context: {},
  } as any) as Promise<Response>;

describe('api.admin.academy.menu', () => {
  beforeEach(() => {
    saveMenu.mockReset().mockResolvedValue({ items, modifiedAt: 'later' });
    vi.mocked(createSupabaseServerClient).mockReturnValue({
      client: {},
      headers: new Headers(),
    } as any);
    vi.mocked(AcademyServiceServer).mockImplementation(function () {
      return { saveMenu } as any;
    });
  });

  it('saves the whole menu and returns when it changed', async () => {
    const res = await request('PUT', { items, menuModifiedAt });

    expect(await res.json()).toEqual({ items, modifiedAt: 'later' });
    expect(saveMenu).toHaveBeenCalledWith(items, menuModifiedAt);
  });

  it('needs the time the menu last changed', async () => {
    expect((await request('PUT', { items })).status).toBe(400);
    expect(saveMenu).not.toHaveBeenCalled();
  });

  it('is a 409 when someone else changed the menu', async () => {
    saveMenu.mockRejectedValue(conflictError('Changed'));

    expect((await request('PUT', { items, menuModifiedAt })).status).toBe(409);
  });

  it('rejects non-PUT requests', async () => {
    expect((await request('POST', { items, menuModifiedAt })).status).toBe(405);
  });
});
