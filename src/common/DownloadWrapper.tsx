import { observer } from 'mobx-react';
import type { Author, MediaFile } from 'oa-shared';
import { bytesToSize } from 'oa-shared';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import { useProfileStore } from 'src/stores/Profile/profile.store';
import { DownloadButton, DownloadLink } from '@/components/ui/download-button';
import { DownloadCounter } from '@/components/ui/download-counter';
import { DownloadSupportDialog } from '@/components/ui/download-support-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { trackEvent } from './Analytics';
import { useDonationSettings } from './useDonationSettings';

const DOWNLOAD_FILES = 'Download files';
const PENDING_DOWNLOAD_KEY = 'pendingDownload';
const PENDING_DOWNLOAD_TTL = 15 * 60 * 1000;

const savePendingDownload = (url: string) =>
  sessionStorage.setItem(
    PENDING_DOWNLOAD_KEY,
    JSON.stringify({ url, expiresAt: Date.now() + PENDING_DOWNLOAD_TTL }),
  );

const takePendingDownload = (url: string) => {
  const pending = JSON.parse(sessionStorage.getItem(PENDING_DOWNLOAD_KEY) ?? 'null');

  if (pending?.url !== url) {
    return false;
  }

  sessionStorage.removeItem(PENDING_DOWNLOAD_KEY);
  return pending.expiresAt > Date.now();
};

interface IProps {
  contentType: 'research' | 'projects';
  fileDownloadCount: number;
  fileLink?: string;
  files?: MediaFile[];
  author?: Author | null;
}

export const DownloadWrapper = observer((props: IProps) => {
  const { author, contentType, fileDownloadCount, fileLink, files = [] } = props;
  const { profile, isMember, upgradeBadgeForCurrentUser } = useProfileStore();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const singleFileRef = useRef<HTMLAnchorElement>(null);
  const navigate = useNavigate();

  const acceptsDonations = !!author?.profileType?.isSpace && !!author.donationsEnabled;
  const { settings, donationUrl, loadSettings } = useDonationSettings(
    acceptsDonations ? author.id : undefined,
  );

  const memberUrl = upgradeBadgeForCurrentUser?.actionUrl;
  const canAskForSupport = isMember === false && (acceptsDonations || !!memberUrl);
  const singleFileUrl = files.length === 1 ? files[0].url : undefined;

  useEffect(() => {
    if (isMember !== undefined && singleFileUrl && takePendingDownload(singleFileUrl)) {
      singleFileRef.current?.click();
    }
  }, [isMember, singleFileUrl]);

  if (!fileLink && files.length === 0) {
    return null;
  }

  const handleLoggedOutClick = () => {
    if (singleFileUrl) {
      savePendingDownload(singleFileUrl);
    }
    navigate(`/sign-in?returnUrl=${encodeURIComponent(location.pathname)}`);
  };

  const handleDownload = async () => {
    if (!canAskForSupport || !(await loadSettings())) {
      return;
    }
    setIsDialogOpen(true);
    trackEvent({ action: 'donationModalOpened', category: contentType });
  };

  if (!profile) {
    return (
      <div className="flex flex-col gap-2">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger render={<DownloadButton />} onClick={handleLoggedOutClick}>
              {DOWNLOAD_FILES}
            </TooltipTrigger>
            <TooltipContent>Log in to download</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <DownloadCounter total={fileDownloadCount} />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <DownloadSupportDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        description={settings?.description}
        donationUrl={acceptsDonations ? donationUrl : undefined}
        memberUrl={memberUrl}
        onSupportClick={() => trackEvent({ action: 'clickSupport', category: contentType })}
      />
      {fileLink && (
        <DownloadLink href={fileLink} isExternal onClick={handleDownload}>
          {DOWNLOAD_FILES}
        </DownloadLink>
      )}
      {files.map((file) => (
        <DownloadLink
          key={file.id}
          ref={singleFileUrl ? singleFileRef : undefined}
          href={file.url}
          onClick={handleDownload}
        >
          {`${file.name} (${bytesToSize(file.size || 0)})`}
        </DownloadLink>
      ))}
      <DownloadCounter total={fileDownloadCount} />
    </div>
  );
});
