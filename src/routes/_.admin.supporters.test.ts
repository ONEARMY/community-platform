import { beforeEach, describe, expect, it, vi } from 'vitest';
import { loader } from './_.admin.supporters';

const range = vi.fn();
const query = { order: vi.fn(() => query), range };
const rpc = vi.fn(() => query);

vi.mock('src/repository/supabase.server', () => ({
  createSupabaseServerClient: () => ({ client: { rpc } }),
}));

const load = (search: string) =>
  loader({ request: new Request(`http://localhost/admin/supporters${search}`) } as Parameters<
    typeof loader
  >[0]);

describe('admin supporters loader', () => {
  beforeEach(() => range.mockResolvedValue({ data: [], count: 45 }));

  it('loads one page and counts the pages', async () => {
    const result = await load('?page=3');

    expect(range).toHaveBeenLastCalledWith(40, 59);
    expect(result).toMatchObject({ page: 3, totalPages: 3 });
  });

  it('falls back to the first page', async () => {
    await load('?page=-2');

    expect(range).toHaveBeenLastCalledWith(0, 19);
  });
});
