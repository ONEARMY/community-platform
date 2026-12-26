import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { Alert, AlertDescription } from '@/components/ui/alert';
import Information from '@/components/ui/icons/information.svg?react';
import { findAdminPage } from './adminSections';
import { adminLabels } from './labels';

interface IProps {
  title: string;
  description: string;
  isChangedOnLiveSite?: boolean;
  note?: string;
  children?: ReactNode;
}

export function AdminPageHeader({
  title,
  description,
  isChangedOnLiveSite,
  note,
  children,
}: IProps) {
  const { pathname } = useLocation();
  const isViewOnly = findAdminPage(pathname)?.page.isViewOnly;

  return (
    <div className="flex flex-col gap-4">
      {note && (
        <Alert variant="muted" role="note" className="w-fit">
          <Information />
          <AlertDescription size="sm">{note}</AlertDescription>
        </Alert>
      )}
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="flex max-w-160 flex-col gap-1">
          <h1 className="text-lg font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">{description}</p>
          {isViewOnly && (
            <p className="text-sm text-muted-foreground">
              <strong className="font-semibold">{adminLabels.viewOnly}.</strong>
              {isChangedOnLiveSite && ' To change something, open it on the live site.'}
            </p>
          )}
        </div>
        {children && <div className="ml-auto flex flex-wrap items-center gap-2">{children}</div>}
      </div>
    </div>
  );
}
