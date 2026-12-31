import { useLocation, useNavigation } from 'react-router';

export function useTargetPathname() {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const isAdminNavigation = pathname.startsWith('/admin') && !navigation.formMethod;

  return (isAdminNavigation && navigation.location?.pathname) || pathname;
}
