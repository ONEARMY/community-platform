import type { AdminContentCounts } from 'src/services/adminCountsService.server';
import { shortFormatNumber } from 'src/utils/helpers';
import { Badge } from '@/components/ui/badge';
import { AdminSectionIndex } from '../AdminSectionIndex';
import { CountFact } from '../CountFact';

const PUBLISHED = 'published';

interface IProps {
  counts: AdminContentCounts;
}

export function ContentIndexPage({ counts }: IProps) {
  return (
    <AdminSectionIndex
      section="Content"
      description="Everything your community has made and shared."
      facts={{
        '/admin/news': { main: <CountFact count={counts.news} one={PUBLISHED} /> },
        '/admin/projects': {
          main: <CountFact count={counts.projects} one={PUBLISHED} />,
          extra: counts.projectsToModerate > 0 && (
            <Badge variant="warning">
              <span className="normal-case">
                {shortFormatNumber(counts.projectsToModerate)} to moderate
              </span>
            </Badge>
          ),
        },
        '/admin/remakes': {
          main: <CountFact count={counts.remakes} one="remake" many="remakes" />,
        },
        '/admin/research': { main: <CountFact count={counts.research} one={PUBLISHED} /> },
        '/admin/questions': { main: <CountFact count={counts.questions} one={PUBLISHED} /> },
        '/admin/map-pins': {
          main: <CountFact count={counts.mapPins} one="pin" many="pins" />,
        },
        '/admin/categories': {
          main: <CountFact count={counts.categories} one="category" many="categories" />,
        },
        '/admin/tags': { main: <CountFact count={counts.tags} one="tag" many="tags" /> },
      }}
    />
  );
}
