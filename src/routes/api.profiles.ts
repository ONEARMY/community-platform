import type { DBProfile } from 'oa-shared';
import type { LoaderFunctionArgs } from 'react-router';
import { ProfileFactory } from 'src/factories/profileFactory.server';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { escapeFilterValue } from 'src/utils/helpers';

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  const url = new URL(request.url);
  const params = new URLSearchParams(url.search);
  const q = params.get('q');

  if (!q) {
    return Response.json({}, { headers, status: 400, statusText: 'q is required' });
  }

  const claims = await client.auth.getClaims();

  if (!claims.data?.claims) {
    return Response.json({}, { headers, status: 401 });
  }

  const term = escapeFilterValue(q);

  const { data } = await client
    .from('profiles')
    .select(
      `
      id,
      created_at,
      ...identities!inner(username,display_name,photo,country),
      badges:profile_badges_relations(
        profile_badges(
          id,
          name,
          display_name,
          image_url,
          action_url
        )
      )`,
    )
    .or(`username.ilike."%${term}%",display_name.ilike."%${term}%"`, {
      referencedTable: 'identities',
    })
    .or('moderation.is.null,moderation.eq.accepted')
    .limit(10);
  const profileFactory = new ProfileFactory(client);

  const profiles = data?.map((x) => profileFactory.fromDB(x as unknown as DBProfile));

  return Response.json(profiles, { headers, status: 200 });
};
