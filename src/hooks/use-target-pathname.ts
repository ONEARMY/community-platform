import { useLocation, useNavigation } from 'react-router';

const INSTANT_AREAS = ['/admin', '/academy-v2'];

export function useTargetPathname() {
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const isInstantNavigation =
    INSTANT_AREAS.some((area) => pathname.startsWith(area)) && !navigation.formMethod;

  return (isInstantNavigation && navigation.location?.pathname) || pathname;
}
