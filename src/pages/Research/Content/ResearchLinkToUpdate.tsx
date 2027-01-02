import type { ResearchItem, ResearchUpdate } from 'oa-shared';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import Check from '@/components/ui/icons/check.svg?react';
import CopyLink from '@/components/ui/icons/copy-link.svg?react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

interface IProps {
  research: ResearchItem;
  update: ResearchUpdate;
}

export const ResearchLinkToUpdate = ({ research, update }: IProps) => {
  const [showCheck, setShowCheck] = useState(false);

  const copyURLtoClipboard = async (slug: string, id: number) => {
    try {
      // this try-catch is mainly for cypress not to error
      await navigator.clipboard.writeText(`${location.origin}/research/${slug}#update_${id}`);
    } catch (_) {}
    setShowCheck(true);

    setTimeout(() => {
      setShowCheck(false);
    }, 2000);
  };

  const label = showCheck ? 'Link copied.' : 'Share this update';

  return (
    <Tooltip>
      <TooltipTrigger
        render={<Button variant="ghost" size="icon-lg" />}
        closeOnClick={false}
        onClick={() => copyURLtoClipboard(research.slug, update.id)}
        data-cy="ResearchLinkToUpdate"
        aria-label={label}
      >
        {showCheck ? (
          <Check className="size-6 text-green" aria-hidden="true" />
        ) : (
          <CopyLink className="size-6" aria-hidden="true" />
        )}
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};
