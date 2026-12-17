import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { AdminAcademyPage } from 'src/pages/Admin/Academy/AdminAcademyPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { AcademyServiceServer } from 'src/services/academyService.server';

export const handle = { breadcrumb: 'Academy' };

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);
  const academy = await new AcademyServiceServer(client).get();

  return {
    title: academy?.title ?? null,
    content: academy?.content ?? null,
  };
}

export default function Index() {
  const data = useLoaderData<typeof loader>();

  return <AdminAcademyPage {...data} />;
}

