import { useLocation } from 'react-router';

export function useReturnPath(to: string) {
  const { pathname } = useLocation();
  return `${to}?returnUrl=${encodeURIComponent(pathname)}`;
}
