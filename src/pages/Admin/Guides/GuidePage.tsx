import type { ComponentType } from 'react';
import { AdminPageHeader } from '../AdminPageHeader';
import { AudienceSegments } from './content/AudienceSegments';
import { Badges } from './content/Badges';
import { EmailsWeSend } from './content/EmailsWeSend';
import { ExportingUserData } from './content/ExportingUserData';
import { HandleWithCare } from './content/HandleWithCare';
import { NotInTheAppYet } from './content/NotInTheAppYet';
import { OurDesignGuide } from './content/OurDesignGuide';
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
  'exporting-user-data': ExportingUserData,
  'emails-we-send': EmailsWeSend,
  'our-design-guide': OurDesignGuide,
};

interface IProps {
  guide: Pick<AdminGuide, 'slug' | 'title' | 'summary'>;
}

export function GuidePage({ guide }: IProps) {
  const Content = GUIDE_CONTENT[guide.slug];

  return (
    <div className="flex flex-col gap-4 pb-8">
      <AdminPageHeader title={guide.title} description={guide.summary} />
      <article className="prose dark:prose-invert">
        <Content />
      </article>
    </div>
  );
}
