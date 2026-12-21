import type { ActionFunctionArgs } from 'react-router';
import { data, redirect } from 'react-router';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { getReturnUrl } from 'src/utils/redirect.server';
import { rolesCookie } from 'src/utils/rolesCookie.server';

export const loader = async ({ request }: ActionFunctionArgs) => {
  const { client, headers } = createSupabaseServerClient(request);

  const { error } = await client.auth.signOut();
  headers.append('Set-Cookie', rolesCookie.clear());

  if (error) {
    return data({ success: false }, { headers });
  }

  return redirect(getReturnUrl(request), { headers });
};
