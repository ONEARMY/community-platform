import type { ChecklistStats } from 'oa-shared';
import { useLoaderData } from 'react-router';
import { CHECKLIST_STARTED } from 'src/pages/Admin/Onboarding/checklistSteps';
import { OnboardingPage } from 'src/pages/Admin/Onboarding/OnboardingPage';
import { createSupabaseAdminServerClient } from 'src/repository/supabaseAdmin.server';

export async function loader() {
  const client = createSupabaseAdminServerClient();
  const { data, error } = await client.rpc('get_admin_checklist_stats', {
    p_tenant_id: process.env.TENANT_ID!,
    p_since: CHECKLIST_STARTED,
  });

  if (error) {
    throw error;
  }

  return { stats: data as unknown as ChecklistStats, since: CHECKLIST_STARTED };
}

export default function Index() {
  const { stats, since } = useLoaderData<typeof loader>();

  return <OnboardingPage stats={stats} since={since} />;
}
