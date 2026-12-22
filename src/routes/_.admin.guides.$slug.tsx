import type { LoaderFunctionArgs } from 'react-router';
import { data, useLoaderData } from 'react-router';
import { GuidePage } from 'src/pages/Admin/Guides/GuidePage';
import { ADMIN_GUIDES } from 'src/pages/Admin/Guides/guides';
import { NotFoundPage } from 'src/pages/NotFound/NotFound';

export async function loader({ params }: LoaderFunctionArgs) {
  const guide = ADMIN_GUIDES.find(({ slug }) => slug === params.slug) ?? null;

  return data({ guide }, { status: guide ? 200 : 404 });
}

export default function Index() {
  const { guide } = useLoaderData<typeof loader>();

  return guide ? <GuidePage guide={guide} /> : <NotFoundPage />;
}
