import { type ReactNode, useEffect, useState } from 'react';
import { useNavigation } from 'react-router';
import { Spinner } from '@/components/ui/spinner';
import { cn } from '@/lib/utils';
import { adminLabels } from './labels';

export const LOADING_DELAY_MS = 150;

interface IProps {
  className?: string;
  children: ReactNode;
}

export function AdminPageArea({ className, children }: IProps) {
  const { location, formMethod } = useNavigation();
  const isNavigating = !!location && !formMethod;
  const [isDelayOver, setIsDelayOver] = useState(false);

  useEffect(() => {
    if (!isNavigating) {
      return;
    }

    const timer = setTimeout(() => setIsDelayOver(true), LOADING_DELAY_MS);

    return () => {
      clearTimeout(timer);
      setIsDelayOver(false);
    };
  }, [isNavigating]);

  const isLoading = isNavigating && isDelayOver;

  return (
    <div className={cn('relative', className)} aria-busy={isLoading}>
      <span role="status" className="sr-only">
        {isLoading ? adminLabels.loadingPage : ''}
      </span>
      {isLoading && (
        <div aria-hidden="true" className="absolute inset-x-0 top-8 z-10">
          <Spinner />
        </div>
      )}
      <div className={cn(isLoading && 'pointer-events-none opacity-40')}>{children}</div>
    </div>
  );
}
