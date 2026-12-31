import { useContext } from 'react';
import { Link } from 'react-router';
import { TenantContext } from 'src/pages/common/TenantContext';

const LINK_CLASSES =
  'flex min-h-9 items-center hover:underline focus-visible:underline desktop-nav:min-h-8';

export const AdminBar = () => {
  const tenantContext = useContext(TenantContext);
  const communityName = tenantContext?.siteNameShort || tenantContext?.siteName || 'Community';

  return (
    <nav
      aria-label="Admin"
      data-cy="admin-bar"
      className="flex items-center justify-between gap-3 bg-black px-3 font-nav text-sm tracking-wide text-white desktop-nav:px-5"
    >
      <Link to="/admin" className={`${LINK_CLASSES} min-w-0`}>
        <span className="truncate">{communityName} admin</span>
      </Link>
      <Link to="/" className={`${LINK_CLASSES} shrink-0`}>
        Back to site
      </Link>
    </nav>
  );
};
