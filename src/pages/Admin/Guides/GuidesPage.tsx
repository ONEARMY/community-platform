import { adminLabels } from 'src/pages/Admin/labels';
import { AdminCardGrid } from '../AdminCardGrid';
import { AdminPageHeader } from '../AdminPageHeader';
import { ADMIN_GUIDES, GUIDE_GROUPS, getGuideHref } from './guides';

export function GuidesPage() {
  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader
        title={adminLabels.guides}
        description="Short pages about how things work here. You don't need to know any code."
      />
      {GUIDE_GROUPS.map(({ id, label }) => (
        <section key={id} aria-labelledby={`guides-${id}`} className="flex flex-col gap-3">
          <h2 id={`guides-${id}`} className="font-semibold">
            {label}
          </h2>
          <AdminCardGrid
            featured={id === 'start'}
            cards={ADMIN_GUIDES.filter(({ group }) => group === id).map(
              ({ slug, title, summary, icon }) => ({
                href: getGuideHref(slug),
                label: title,
                description: summary,
                icon,
              }),
            )}
          />
        </section>
      ))}
    </div>
  );
}
