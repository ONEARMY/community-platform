import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router';

export const useScrollToCurrentPage = () => {
  const { pathname } = useLocation();
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const nav = navRef.current;
    const current = nav?.querySelector<HTMLElement>('[aria-current=page]');

    if (!nav || !current) {
      return;
    }

    const centreCurrent = () => {
      nav.scrollLeft = current.offsetLeft - (nav.clientWidth - current.offsetWidth) / 2;
    };

    centreCurrent();
    const observer = new ResizeObserver(centreCurrent);
    observer.observe(nav);
    observer.observe(current);

    return () => observer.disconnect();
  }, [pathname]);

  return navRef;
};
