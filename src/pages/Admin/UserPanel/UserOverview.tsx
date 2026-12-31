import type { AdminMembershipStatus, AdminProfileDetails } from 'oa-shared';
import { contentReachSettings, userVisitorPreferencePolicies } from 'oa-shared';
import type { ReactNode } from 'react';
import { ModerationBadge } from 'src/pages/Admin/ModerationBadge';
import { visitorDisplayData } from '@/components/ui/visitorDisplayData';

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeZone: 'UTC' });

const SIGNUP_SOURCES: Record<string, string> = {
  sign_up: 'Sign-up page',
  membership: 'Supporter checkout',
};

const MEMBERSHIP: Record<AdminMembershipStatus, string> = {
  active: 'Active',
  pause_planned: 'Pause planned',
  paused: 'Paused',
  set_to_end: 'Set to end',
};

const formatDate = (date: Date | string | null | undefined) =>
  date ? DATE_FORMAT.format(new Date(date)) : 'Never';

const yesNo = (value: boolean) => (value ? 'Yes' : 'No');

const onOff = (value: boolean) => (value ? 'On' : 'Off');

type Fact = { label: string; value: ReactNode; isWide?: boolean };

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="flex flex-col gap-2">
      <h3 className="font-medium">{title}</h3>
      {children}
    </section>
  );
}

export function Facts({ facts }: { facts: Fact[] }) {
  return (
    <dl className="grid grid-cols-2 gap-3 rounded-md bg-muted p-3 sm:grid-cols-4">
      {facts.map(({ label, value, isWide }) => (
        <div key={label} className={isWide ? 'col-span-2' : undefined}>
          <dt className="text-xs text-muted-foreground">{label}</dt>
          <dd className="wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function UserOverview({ details }: { details: AdminProfileDetails }) {
  const { profile, signupSource, overview } = details;
  const { emails, sharing, mapPin } = overview;
  const policy = userVisitorPreferencePolicies.find(
    (value) => value === profile.visitorPolicy?.policy,
  );
  const newsReach = contentReachSettings.find(
    ({ value }) => value === (emails.newsReach ?? 'important'),
  );

  return (
    <div className="flex flex-col gap-5">
      <Section title="Account">
        <Facts
          facts={[
            { label: 'Email', value: overview.email ?? 'No email.', isWide: true },
            { label: 'Email confirmed', value: yesNo(overview.emailConfirmed) },
            { label: 'Last sign in', value: formatDate(overview.lastSignInAt) },
            { label: 'Joined', value: formatDate(profile.createdAt) },
            { label: 'Last visited', value: formatDate(overview.lastVisited) },
            { label: 'Last active', value: formatDate(profile.lastActive) },
            {
              label: 'Signed up via',
              value: signupSource
                ? (SIGNUP_SOURCES[signupSource] ?? signupSource)
                : 'Not recorded.',
            },
          ]}
        />
      </Section>

      <Section title="Membership">
        <p>{overview.membership ? MEMBERSHIP[overview.membership] : 'No membership.'}</p>
        {overview.stripeUrl && (
          <a href={overview.stripeUrl} target="_blank" rel="noreferrer" className="w-fit underline">
            Open in Stripe
          </a>
        )}
      </Section>

      <Section title="Profile">
        <Facts
          facts={[
            { label: 'About', value: profile.about || 'Nothing written.', isWide: true },
            { label: 'Website', value: profile.website || 'No website.', isWide: true },
            { label: 'Country', value: profile.country || 'No country.' },
            {
              label: 'Map pin',
              value: mapPin
                ? [mapPin.name, mapPin.country].filter(Boolean).join(', ') || 'Unnamed pin'
                : 'No map pin.',
            },
            {
              label: 'Badges',
              value: profile.badges?.map((badge) => badge.displayName).join(', ') || 'No badges.',
            },
            {
              label: 'Tags',
              value: profile.tags?.map((tag) => tag.name).join(', ') || 'No tags.',
            },
            { label: 'Total views', value: profile.totalViews },
          ]}
        />
      </Section>

      {profile.type?.isSpace && (
        <Section title="Space">
          <div className="flex flex-wrap items-center gap-2">
            <span>Moderation</span>
            {profile.moderation ? <ModerationBadge status={profile.moderation} /> : 'Not reviewed'}
          </div>
          <Facts
            facts={[
              {
                label: 'Visitors',
                value: policy ? visitorDisplayData.get(policy)?.label : 'Not shown.',
              },
              { label: 'Cover images', value: profile.coverImages?.length || 'No cover images.' },
              { label: 'Feedback', value: profile.moderationFeedback || 'No feedback.' },
            ]}
          />
        </Section>
      )}

      <Section title="Access">
        <Facts
          facts={[
            { label: 'Roles', value: profile.roles?.join(', ') || 'No roles.' },
            { label: 'Contactable', value: yesNo(!!profile.isContactable) },
            { label: 'Blocked from messaging', value: yesNo(profile.isBlockedFromMessaging) },
            { label: 'Donations', value: onOff(profile.donationsEnabled) },
          ]}
        />
      </Section>

      <Section title="Emails">
        {emails.isUnsubscribed ? (
          <p>They have unsubscribed from emails.</p>
        ) : (
          <Facts
            facts={[
              { label: 'Comments', value: onOff(emails.comments) },
              { label: 'Replies', value: onOff(emails.replies) },
              { label: 'Research updates', value: onOff(emails.researchUpdates) },
              { label: 'News', value: newsReach?.preferencesLabel },
            ]}
          />
        )}
      </Section>

      <Section title="Sharing">
        <Facts
          facts={[
            { label: 'Ambassador code', value: sharing.ambassadorCode ?? 'Not an ambassador.' },
            { label: 'Shares', value: sharing.shares },
            { label: 'Visits from shares', value: sharing.visits },
            { label: 'Installed the app', value: yesNo(sharing.hasDownloadedApp) },
          ]}
        />
      </Section>
    </div>
  );
}
