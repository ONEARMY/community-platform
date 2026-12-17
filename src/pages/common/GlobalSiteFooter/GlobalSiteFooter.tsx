import { useContext, useMemo } from 'react';
import { useLocation } from 'react-router';
import { SiteFooter } from '@/components/ui/site-footer';

import { TenantContext } from '../TenantContext';

const HIDDEN_PATHS = ['/', '/map', '/academy', '/support', '/admin'];

const isHiddenPath = (path: string) =>
  HIDDEN_PATHS.some((p) => (p === '/' ? path === p : path === p || path.startsWith(`${p}/`)));

const GlobalSiteFooter = () => {
  const tenantContext = useContext(TenantContext);
  const location = useLocation();

  const showFooter = useMemo(() => !isHiddenPath(location?.pathname ?? ''), [location?.pathname]);

  return showFooter ? (
    <SiteFooter siteName={tenantContext?.siteName || 'Community Platform'} />
  ) : null;
};

export default GlobalSiteFooter;
