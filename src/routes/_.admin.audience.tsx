import type {
  ActiveDetails,
  AudienceDetails,
  AudienceSummary,
  CasualDetails,
  CoreDetails,
  MembersDetails,
} from 'oa-shared';
import { useLoaderData } from 'react-router';
import { AudiencePage } from 'src/pages/Admin/Audience/AudiencePage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';

type AdminClient = ReturnType<typeof createSupabaseAdminServerClient>;

const getSummary = async (client: AdminClient) => {
  const { data, error } = await client.rpc('get_audience_summary', {
    p_tenant_id: process.env.TENANT_ID!,
  });

  if (error) {
    throw error;
  }

  return data as unknown as AudienceSummary;
};

const getDetails = async <T extends AudienceDetails>(
  client: AdminClient,
  segment: T['segment'],
) => {
  const { data, error } = await client.rpc('get_audience_details', {
    p_tenant_id: process.env.TENANT_ID!,
    p_segment: segment,
  });

  if (error) {
    throw error;
  }

  return data as unknown as T;
};

export async function loader() {
  const client = createSupabaseAdminServerClient();

  const [summary, coreDetails, membersDetails, activeDetails, casualDetails] = await Promise.all([
    getSummary(client),
    getDetails<CoreDetails>(client, 'core'),
    getDetails<MembersDetails>(client, 'members'),
    getDetails<ActiveDetails>(client, 'active'),
    getDetails<CasualDetails>(client, 'casual'),
  ]);

  return { summary, coreDetails, membersDetails, activeDetails, casualDetails };
}

export default function Index() {
  const details = useLoaderData<typeof loader>();

  return <AudiencePage {...details} />;
}
