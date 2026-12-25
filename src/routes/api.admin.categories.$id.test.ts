import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { CategoryServiceServer } from 'src/services/categoryService.server';
import { FactoryCategory } from 'src/test/factories/Category';
import type { CategoryUsage } from 'src/utils/categories';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { action } from './api.admin.categories.$id';

vi.mock('src/repository/supabase.server');
vi.mock('src/services/categoryService.server');

const setup = (usage: Partial<CategoryUsage> = {}) => {
  vi.mocked(createSupabaseServerClient).mockReturnValue({
    client: {},
    headers: new Headers(),
  } as any);

  const service = {
    getAllWithUsage: vi.fn().mockResolvedValue([
      {
        category: { ...FactoryCategory, id: 1 },
        usage: { projects: 0, questions: 0, research: 0, news: 0, ...usage },
      },
    ]),
    delete: vi.fn().mockResolvedValue(undefined),
  };

  vi.mocked(CategoryServiceServer).mockImplementation(function () {
    return service as any;
  });

  return service;
};

const deleteCategory = (id: number) =>
  action({
    request: new Request(`http://localhost/api/admin/categories/${id}`, { method: 'DELETE' }),
    params: { id: String(id) },
    context: {},
  } as any) as Promise<Response>;

describe('admin category by id', () => {
  beforeEach(() => vi.clearAllMocks());

  it('deletes an unused category', async () => {
    const service = setup();

    const res = await deleteCategory(1);

    expect(res.status).toBe(200);
    expect(service.delete).toHaveBeenCalledWith(1);
  });

  it.each([
    [{ projects: 3 }, 'Used by 3 projects. Move them to another category before deleting it.'],
    [{ questions: 1 }, 'Used by 1 question. Move it to another category before deleting it.'],
    [
      { research: 1, news: 2 },
      'Used by 1 research post, 2 news posts. Move them to another category before deleting it.',
    ],
  ])('refuses to delete a category used by %o', async (usage, message) => {
    const service = setup(usage);

    const res = await deleteCategory(1);

    expect(res.status).toBe(409);
    expect(await res.text()).toContain(message);
    expect(service.delete).not.toHaveBeenCalled();
  });
});
