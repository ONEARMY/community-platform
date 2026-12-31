import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { CONTENT_STATES, type ContentState, isEveryValue } from 'src/utils/contentState';
import { escapeFilterValue } from 'src/utils/helpers';

const PROFILE_PAGE_SIZE = 1000;

export async function getAdminContentSearch(
  client: SupabaseClient<Database>,
  params: URLSearchParams,
): Promise<string | null> {
  const search = params.get('q')?.trim();
  if (!search) {
    return null;
  }

  const term = escapeFilterValue(search);
  const profileIds: number[] = [];
  let from = 0;

  while (true) {
    const { data, error } = await client
      .from('profiles')
      .select('id')
      .or(`username.ilike."%${term}%",display_name.ilike."%${term}%"`)
      .order('id', { ascending: true })
      .range(from, from + PROFILE_PAGE_SIZE - 1);

    if (error) {
      throw error;
    }

    const profiles = data ?? [];
    profileIds.push(...profiles.map((profile) => profile.id));
    if (profiles.length < PROFILE_PAGE_SIZE) {
      break;
    }
    from += profiles.length;
  }

  return [
    `title.ilike."%${term}%"`,
    ...(profileIds.length > 0 ? [`created_by.in.(${profileIds.join(',')})`] : []),
  ].join(',');
}

export async function countAdminSearchInOtherStates(
  client: SupabaseClient<Database>,
  table: 'news' | 'research' | 'questions',
  searchQuery: string | null,
  result: { count: number | null; error: { code: string } | null },
  states: readonly ContentState[],
  categoryId: number | null = null,
): Promise<number> {
  if (
    !searchQuery ||
    result.error ||
    (result.count ?? 0) > 0 ||
    isEveryValue(states, CONTENT_STATES)
  ) {
    return 0;
  }

  let query = client.from(table).select('id', { count: 'exact', head: true }).or(searchQuery);
  if (categoryId !== null) {
    query = query.eq('category', categoryId);
  }
  const { count, error } = await query;

  if (error) {
    throw error;
  }

  return count ?? 0;
}
