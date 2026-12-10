import type { Profile, UserVisitorPreferencePolicy } from 'oa-shared';
import { badgeVariants } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import InformationIcon from '@/components/ui/icons/information.svg?react';
import SendIcon from '@/components/ui/icons/send.svg?react';
import VisitorsAppointmentIcon from '@/components/ui/icons/visitors-appointment.svg?react';
import VisitorsClosedIcon from '@/components/ui/icons/visitors-closed.svg?react';
import VisitorsOpenIcon from '@/components/ui/icons/visitors-open.svg?react';
import { visitorDisplayData } from '@/components/ui/visitorDisplayData';
import { cn } from '@/lib/utils';

const policyVariants: Record<UserVisitorPreferencePolicy, 'success' | 'info' | 'outline'> = {
  open: 'success',
  appointment: 'info',
  closed: 'outline',
};

const policyIcons = {
  open: VisitorsOpenIcon,
  appointment: VisitorsAppointmentIcon,
  closed: VisitorsClosedIcon,
};

interface IProps {
  user: Profile;
  onContact?: () => void;
}

export const ProfileVisitorPolicy = ({ user, onContact }: IProps) => {
  const { displayName, type, visitorPolicy } = user;
  const displayData = visitorPolicy && visitorDisplayData.get(visitorPolicy.policy);

  if (!type?.isSpace || !visitorPolicy || !displayData) {
    return null;
  }

  const { policy, details } = visitorPolicy;
  const Icon = policyIcons[policy];
  const canContact = !!onContact && policy !== 'closed';

  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            data-cy="tag-openToVisitors"
            className={cn(
              badgeVariants({ variant: policyVariants[policy] }),
              'cursor-pointer text-sm',
            )}
          />
        }
      >
        {displayData.label}
        <InformationIcon aria-hidden="true" />
      </DialogTrigger>
      <DialogContent data-cy="VisitorModal">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Icon aria-hidden="true" className="size-6 shrink-0" />
            <DialogTitle>{displayData.label}</DialogTitle>
          </div>
          {details && <span>Details from {displayName}:</span>}
          <DialogDescription>{details || displayData.default}</DialogDescription>
        </DialogHeader>
        {canContact && (
          <DialogFooter>
            <DialogClose render={<Button />} onClick={onContact}>
              <SendIcon data-icon="inline-start" aria-hidden="true" />
              Contact the space
            </DialogClose>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
};
