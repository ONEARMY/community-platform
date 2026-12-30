import type { LoaderFunctionArgs } from 'react-router';
import { useLoaderData } from 'react-router';
import { CategoriesPage } from 'src/pages/Admin/Categories/CategoriesPage';
import { createSupabaseServerClient } from 'src/repository/supabase.server';
import { CategoryServiceServer } from 'src/services/categoryService.server';

export { AdminLoadError as ErrorBoundary } from 'src/pages/Admin/AdminLoadError';

export async function loader({ request }: LoaderFunctionArgs) {
  const { client } = createSupabaseServerClient(request);

  const categories = await new CategoryServiceServer(client).getAllWithUsage();

  return { categories };
}

export default function Index() {
  const { categories } = useLoaderData<typeof loader>();

  return <CategoriesPage categories={categories} />;
}
