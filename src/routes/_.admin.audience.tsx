import { useLoaderData } from 'react-router';
import { AudiencePage } from 'src/pages/Admin/Audience/AudiencePage';
import { summaryEverythingOn } from 'src/pages/Admin/Audience/audience.fixtures';

export const handle = { breadcrumb: 'Audience', breadcrumbParent: 'Users' };

export async function loader() {
  return { summary: summaryEverythingOn };
}

export default function Index() {
  const { summary } = useLoaderData<typeof loader>();

  return <AudiencePage summary={summary} />;
}
