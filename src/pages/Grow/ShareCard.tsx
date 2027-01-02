import { Fragment, useState } from 'react';
import { Button } from '@/components/ui/button';
import CopyLinkIcon from '@/components/ui/icons/copy-link.svg?react';
import ShareIcon from '@/components/ui/icons/nav-share.svg?react';
import SendIcon from '@/components/ui/icons/send.svg?react';
import SuccessIcon from '@/components/ui/icons/success.svg?react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { buttons, card } from './labels';
import { useShareCard } from './useShareCard';

interface IProps {
  link: string;
  message: string;
  onShared?: () => void;
}

export const ShareCard = (props: IProps) => {
  const { link } = props;
  const [message, setMessage] = useState(props.message);
  const { copied, shareMessage, copyLink } = useShareCard(message, link, props.onShared);

  const linkParts = link
    .replace(/^https?:\/\//, '')
    .replace(/\/$/, '')
    .split(/(?=[./])/);

  return (
    <div className="overflow-hidden rounded-card border-3 border-outline bg-background -rotate-1">
      <div className="grid grid-cols-1 lg:grid-cols-5">
        <div className="flex flex-col gap-2 border-b-2 border-dashed border-outline p-4 lg:col-span-3 lg:border-r-2 lg:border-b-0">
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

        <div className="flex flex-row-reverse items-end gap-3 p-4 lg:col-span-2 lg:flex-col lg:items-stretch lg:justify-between lg:gap-3">
          <div
            aria-hidden="true"
            className="flex h-14.5 w-11.5 flex-none items-center justify-center border-2 border-dashed border-outline bg-primary lg:ml-auto"
          >
            <ShareIcon className="size-7.5" />
          </div>
          <div className="flex flex-1 flex-col gap-2 text-sm lg:flex-none lg:gap-3">
            <span className="border-b border-outline pb-1">{card.to}</span>
            <span className="border-b border-outline pb-1 wrap-anywhere">
              {linkParts.map((part, index) => (
                <Fragment key={`${index}-${part}`}>
                  {index > 0 && <wbr />}
                  {part}
                </Fragment>
              ))}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2 border-t-2 border-outline p-4">
        <Button size="xl" onClick={shareMessage}>
          {copied === 'message' ? <SuccessIcon /> : <SendIcon />}
          <span aria-live="polite">
            {copied === 'message' ? buttons.messageCopied : buttons.shareMessage}
          </span>
        </Button>
        <Button size="xl" variant="outline" onClick={copyLink}>
          {copied === 'link' ? <SuccessIcon /> : <CopyLinkIcon />}
          <span aria-live="polite">
            {copied === 'link' ? buttons.linkCopied : buttons.copyLink}
          </span>
        </Button>
      </div>
    </div>
  );
};
