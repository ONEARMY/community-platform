import type { AcademyPageSummary } from 'oa-shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import ChevronDown from '@/components/ui/icons/chevron-down.svg?react';
import ChevronRight from '@/components/ui/icons/chevron-right.svg?react';
import { academyLabels, getPageName } from './labels';

interface IProps {
  pages: AcademyPageSummary[];
  isBusy: boolean;
  onRestore: (page: AcademyPageSummary) => void;
}

export function DeletedAcademyPages({ pages, isBusy, onRestore }: IProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} data-cy="academy-deleted-pages">
      <CollapsibleTrigger render={<Button variant="ghost" size="sm" />}>
        {isOpen ? <ChevronDown /> : <ChevronRight />}
        {`Deleted pages (${pages.length})`}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <ul aria-label="Deleted pages">
          {pages.map((page) => (
            <li key={page.id} className="flex min-h-9 items-center justify-between gap-2 pl-5">
              <span className="min-w-0 text-sm break-words text-muted-foreground">
                {getPageName(page)}
              </span>
              <Button
                variant="outline"
                size="sm"
                disabled={isBusy}
                aria-label={`${academyLabels.restore} ${getPageName(page)}`}
                onClick={() => onRestore(page)}
              >
                {academyLabels.restore}
              </Button>
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}
