import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router';
import { useHydrated } from 'remix-utils/use-hydrated';
import { trackEvent } from 'src/common/Analytics';
import { buttonVariants } from '@/components/ui/button';

const buttonClassName = buttonVariants({
  variant: 'secondary',
  size: 'lg',
  className: 'w-full',
});

export interface NewsCta {
  title: string | null;
  body: string | null;
  imageUrl: string | null;
  actionLabel: string | null;
  actionUrl: string | null;
  helpLink: string | null;
  isLoggedIn: boolean;
  isFromEmail: boolean;
}

interface IProps {
  cta: NewsCta;
}

export const NewsMemberCta = ({ cta }: IProps) => {
  if (cta.isFromEmail && !cta.isLoggedIn) {
    return <ReturningMemberCta actionUrl={cta.actionUrl} />;
  }

  if (!cta.title) {
    return null;
  }

  return (
    <CtaBanner>
      <div className="flex flex-col gap-1 items-center">
        <h2 className="font-heading text-2xl">{cta.title}</h2>
        {cta.imageUrl && <img src={cta.imageUrl} alt="" className="size-20 object-contain" />}
        {cta.body && <p className="text-lg whitespace-pre-line">{cta.body}</p>}
      </div>
      {cta.actionUrl && cta.actionLabel && (
        <Link
          to={cta.actionUrl}
          className={buttonClassName}
          onClick={() =>
            trackEvent({
              action: 'clickSupport',
              category: 'news',
              label: cta.actionLabel ?? undefined,
            })
          }
        >
          {cta.actionLabel}
        </Link>
      )}
      {!cta.isLoggedIn && (
        <p className="text-sm">
          Already a member? <LogInLink trackingLabel="default" className="underline" />
        </p>
      )}
      {cta.helpLink && (
        <Link
          to={cta.helpLink}
          className="font-sans text-xs text-muted-foreground underline"
          onClick={() =>
            trackEvent({
              action: 'clickSupportHelp',
              category: 'news',
            })
          }
        >
          How does it work?
        </Link>
      )}
    </CtaBanner>
  );
};

const ReturningMemberCta = ({ actionUrl }: Pick<NewsCta, 'actionUrl'>) => (
  <CtaBanner>
    <div className="flex flex-col gap-1 items-center">
      <h2 className="font-heading text-2xl">Good to see you again!</h2>
      <p className="text-lg">Log in to read this post and join the conversation.</p>
    </div>
    <LogInLink trackingLabel="email" className={buttonClassName} />
    {actionUrl && (
      <p className="text-sm">
        Not a member yet?{' '}
        <Link to={actionUrl} className="underline">
          See how to join
        </Link>
      </p>
    )}
  </CtaBanner>
);

const CtaBanner = ({ children }: { children: ReactNode }) => (
  <div
    data-cy="news-member-cta"
    className="sticky bottom-16 mt-auto -mb-9 z-50 full-bleed-primary-soft text-foreground desktop-nav:bottom-0"
  >
    <div className="mx-auto flex max-w-100 flex-col items-center gap-3 p-4 text-center">
      {children}
    </div>
  </div>
);

interface ILogInLinkProps {
  trackingLabel: 'email' | 'default';
  className: string;
}

const LogInLink = ({ trackingLabel, className }: ILogInLinkProps) => {
  const { pathname, hash } = useLocation();
  const isHydrated = useHydrated();
  const returnUrl = isHydrated ? `${pathname}${hash}` : pathname;

  return (
    <Link
      to={`/sign-in?returnUrl=${encodeURIComponent(returnUrl)}`}
      data-cy="news-cta-log-in"
      className={className}
      onClick={() => trackEvent({ action: 'clickLogin', category: 'news', label: trackingLabel })}
    >
      Log in
    </Link>
  );
};
