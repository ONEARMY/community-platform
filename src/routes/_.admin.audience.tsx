import type { AudienceSummary } from 'oa-shared';
import { useLoaderData } from 'react-router';
import { AudiencePage } from 'src/pages/Admin/Audience/AudiencePage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';

export async function loader() {
  const client = createSupabaseAdminServerClient();

  const { data, error } = await client.rpc('get_audience_summary', {
    p_tenant_id: process.env.TENANT_ID!,
  });

  if (error) {
    throw error;
  }

  return { summary: data as unknown as AudienceSummary };
}

export default function Index() {
  const { summary } = useLoaderData<typeof loader>();

  return <AudiencePage summary={summary} />;
}
