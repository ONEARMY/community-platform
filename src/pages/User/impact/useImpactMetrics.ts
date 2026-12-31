import { useContext } from 'react';
import { TenantContext } from 'src/pages/common/TenantContext';

export const useImpactMetrics = () => {
  const tenantContext = useContext(TenantContext);

  return (tenantContext?.impactMetrics ?? []).filter((metric) => !metric.archived);
};
