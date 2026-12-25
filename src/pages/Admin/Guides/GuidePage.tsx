import type { ComponentType } from 'react';
import { AudienceSegments } from './content/AudienceSegments';
import { Badges } from './content/Badges';
import { EmailsWeSend } from './content/EmailsWeSend';
import { HandleWithCare } from './content/HandleWithCare';
import { NotInTheAppYet } from './content/NotInTheAppYet';
import { ReviewingOrganisations } from './content/ReviewingOrganisations';
import { WhoCanDoWhat } from './content/WhoCanDoWhat';
import type { AdminGuide, AdminGuideSlug } from './guides';

const GUIDE_CONTENT: Record<AdminGuideSlug, ComponentType> = {
  'who-can-do-what': WhoCanDoWhat,
  'handle-with-care': HandleWithCare,
  'not-in-the-app-yet': NotInTheAppYet,
  'reviewing-organisations': ReviewingOrganisations,
  'audience-segments': AudienceSegments,
  badges: Badges,
  'emails-we-send': EmailsWeSend,
};

interface IProps {
  guide: AdminGuide;
}

export function GuidePage({ guide }: IProps) {
  const Content = GUIDE_CONTENT[guide.slug];

  return (
    <article className="prose pb-8 dark:prose-invert">
      <h1>{guide.title}</h1>
      <Content />
    </article>
  );
}
