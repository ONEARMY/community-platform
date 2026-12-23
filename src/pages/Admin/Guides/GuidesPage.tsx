import { Link } from 'react-router';
import { adminLabels } from 'src/pages/Admin/labels';
import { ADMIN_GUIDES, getGuideHref } from './guides';

export function GuidesPage() {
  return (
    <div className="flex max-w-160 flex-col gap-4">
      <div className="flex flex-col gap-1">
        <h1 className="text-lg font-semibold">{adminLabels.guides}</h1>
        <p className="text-sm text-muted-foreground">
          Short pages about how things work here. You don't need to know any code.
        </p>
      </div>
      <ul className="divide-y rounded-card border">
        {ADMIN_GUIDES.map(({ slug, title, summary }) => (
          <li key={slug}>
            <Link to={getGuideHref(slug)} className="flex flex-col gap-1 p-4 hover:bg-muted">
              <span className="font-semibold">{title}</span>
              <span className="text-sm text-muted-foreground">{summary}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
