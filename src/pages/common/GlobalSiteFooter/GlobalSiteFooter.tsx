import { useContext, useMemo } from 'react';
import { useLocation } from 'react-router';
import { isUnderPath } from 'src/pages/PageList';
import { SiteFooter } from '@/components/ui/site-footer';

import { TenantContext } from '../TenantContext';

const HIDDEN_PATHS = ['/', '/map', '/academy', '/support', '/admin'];

const GlobalSiteFooter = () => {
  const tenantContext = useContext(TenantContext);
  const location = useLocation();

  const showFooter = useMemo(() => {
    const path = location?.pathname;
    return !HIDDEN_PATHS.some((p) => isUnderPath(path, p));
  }, [location?.pathname]);

  return showFooter ? (
    <SiteFooter
      siteName={tenantContext?.siteNameShort || tenantContext?.siteName || 'Community Platform'}
    />
  ) : null;
};

export default GlobalSiteFooter;
