import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import Information from '@/components/ui/icons/information.svg?react';
import { EmailGuide } from './EmailGuide';

const TITLE = 'Who gets what';

export function EmailGuideDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" size="sm" className="self-start" />}>
        <Information aria-hidden="true" />
        {TITLE}
      </DialogTrigger>
      <DialogContent className="flex max-h-11/12 flex-col sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>{TITLE}</DialogTitle>
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto">
          <EmailGuide />
        </div>
      </DialogContent>
    </Dialog>
  );
}
