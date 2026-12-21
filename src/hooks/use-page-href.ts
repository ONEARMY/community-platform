import { useSearchParams } from 'react-router';

export function usePageHref(paramName = 'page') {
  const [searchParams] = useSearchParams();

  return (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set(paramName, String(page));
    return `?${params}`;
  };
}
