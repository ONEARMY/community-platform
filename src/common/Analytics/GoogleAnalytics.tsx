import { useContext, useEffect } from 'react';
import ReactGA from 'react-ga4';
import { useMatches } from 'react-router';
import { TenantContext } from 'src/pages/common/TenantContext';

export const GoogleAnalytics = () => {
  const env = useContext(TenantContext);
  const isUnfollowPage = useMatches().some((match) => match.id === 'routes/_.email-unfollow');

  useEffect(() => {
    // Keep analytics disabled for documents opened from signed unfollow links, including history navigation.
    if (isUnfollowPage) {
      return;
    }
    const trackingIds = (env?.gaTrackingId ?? '')
      .split(',')
      .map((id) => id.trim())
      .filter(Boolean);
    if (trackingIds.length) {
      ReactGA.initialize(trackingIds.map((trackingId) => ({ trackingId })));
    }
  }, []);

  return null;
};
