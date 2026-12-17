import { useState } from 'react';
import { Button } from '@/components/ui/button';
import CopyLinkIcon from '@/components/ui/icons/copy-link.svg?react';
import ShareIcon from '@/components/ui/icons/nav-share.svg?react';
import SendIcon from '@/components/ui/icons/send.svg?react';
import SuccessIcon from '@/components/ui/icons/success.svg?react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { buttons, card } from './labels';
import { useShareInvite } from './useShareInvite';

const BUTTON_CLASSES = 'min-h-11 [&_svg]:size-6';

interface IProps {
  link: string;
  message: string;
  onShared?: () => void;
}

export const InviteCard = (props: IProps) => {
  const { link } = props;
  const [message, setMessage] = useState(props.message);
  const { copied, shareMessage, copyLink } = useShareInvite(message, link, props.onShared);

  return (
    <div className="overflow-hidden rounded-card border-2 border-outline bg-background -rotate-1">
      <div className="grid grid-cols-1 lg:grid-cols-5">
        <div className="flex flex-col gap-2 border-b-2 border-dashed border-outline p-4 lg:col-span-3 lg:border-r-2 lg:border-b-0 lg:p-6">
          <span className="font-heading text-2xl">{card.greeting}</span>
          <Label htmlFor="share-message" className="sr-only">
            {card.messageLabel}
          </Label>
          <Textarea
            id="share-message"
            variant="filled"
            aria-describedby="share-message-hint"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
          />
          <p id="share-message-hint" className="text-sm text-muted-foreground">
            {card.messageHint}
          </p>
        </div>

        <div className="flex flex-row-reverse items-end gap-3 p-4 lg:col-span-2 lg:flex-col lg:items-stretch lg:justify-between lg:gap-5 lg:p-6">
          <div
            aria-hidden="true"
            className="flex h-16 w-13 flex-none items-center justify-center rounded-sm border-2 border-dashed border-outline bg-primary lg:ml-auto lg:h-20 lg:w-16"
          >
            <ShareIcon className="size-10 lg:size-12" />
          </div>
          <div className="flex flex-1 flex-col gap-2 text-sm lg:flex-none lg:gap-3">
            <span className="border-b border-outline pb-1">{card.to}</span>
            <span className="border-b border-outline pb-1 break-all">
              {link.replace(/^https?:\/\//, '').replace(/\/$/, '')}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t-2 border-outline p-4 lg:px-6">
        <Button size="lg" className={BUTTON_CLASSES} onClick={shareMessage}>
          {copied === 'message' ? <SuccessIcon /> : <SendIcon />}
          <span aria-live="polite">
            {copied === 'message' ? buttons.messageCopied : buttons.shareMessage}
          </span>
        </Button>
        <Button size="lg" variant="outline" className={BUTTON_CLASSES} onClick={copyLink}>
          {copied === 'link' ? <SuccessIcon /> : <CopyLinkIcon />}
          <span aria-live="polite">
            {copied === 'link' ? buttons.linkCopied : buttons.copyLink}
          </span>
        </Button>
      </div>
    </div>
  );
};
