import type { Meta, StoryObj } from '@storybook/react-vite';
import type { Moderation, TenantSettings } from 'oa-shared';
import { type EmailStoryArgs, emailMeta, emailStory } from '../../../.storybook/emails/EmailPreview';
import { OrganisationApplicationEmail } from './organisation-application-email';

const meta: Meta<EmailStoryArgs> = {
  title: 'Emails/App/Organisation application',
  ...emailMeta(
    'Sent when an organisation applies for a profile, and again each time an admin moderates it. The heading, text and button change with the moderation state. When changes are needed or the application is rejected, the admin\'s feedback is shown. Mirrors `OrganisationApplicationEmail` in `src/.server/templates/organisation-application-email.tsx`.',
  ),
};
export default meta;

type Story = StoryObj<EmailStoryArgs>;

const applicationEmail =
  (moderation: Moderation, feedback: string | null = null) =>
  (settings: TenantSettings) => (
    <OrganisationApplicationEmail
      contactEmail={settings.emailFrom}
      feedback={feedback}
      moderation={moderation}
      profileUrl={`${settings.siteUrl}/u/the_shop`}
      settings={settings}
      settingsUrl={`${settings.siteUrl}/settings/profile`}
      username="the_shop"
    />
  );

export const AwaitingModeration: Story = emailStory(applicationEmail('awaiting-moderation'));

export const Accepted: Story = emailStory(applicationEmail('accepted'));

export const ImprovementsNeeded: Story = emailStory(
  applicationEmail('improvements-needed', 'Add a photo of the machines.'),
);

export const Rejected: Story = emailStory(
  applicationEmail('rejected', 'We could not verify the workspace.'),
);
