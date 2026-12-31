import type { Banner as BannerModel } from 'oa-shared';
import { useEffect, useState } from 'react';
import { bannerService } from 'src/pages/common/banner.service';
import { Banner } from '@/components/ui/banner';
import { Button } from '@/components/ui/button';
import CloseIcon from '@/components/ui/icons/close.svg?react';

export const AlertBanner = () => {
  const [banner, setBanner] = useState<(BannerModel & { show: boolean }) | null>(null);

  useEffect(() => {
    const fetchBanner = async () => {
      const banner = await bannerService.getBanner();

      if (banner) {
        const didUserCloseBefore = localStorage.getItem(`bannerClosed_${banner.id}`) === 'true';
        if (!didUserCloseBefore) {
          setBanner({ ...banner, show: true });
        }
      }
    };

    fetchBanner();
  }, []);

  const onClose = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (banner) {
      localStorage.setItem(`bannerClosed_${banner.id}`, 'true');
      setBanner({ ...banner, show: false });
    }
  };

  if (!banner?.text || !banner.show) {
    return null;
  }

  const bannerContent = (
    <Banner variant="accent" className="justify-between" data-cy="site-banner">
      <div className="size-8 shrink-0" />
      <span>{banner.text}</span>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Close banner"
        data-cy="site-banner-close"
        onClick={onClose}
      >
        <CloseIcon className="text-black" />
      </Button>
    </Banner>
  );

  if (banner.url) {
    return (
      <a href={banner.url} target="_blank" rel="noreferrer">
        {bannerContent}
      </a>
    );
  }

  return bannerContent;
};
