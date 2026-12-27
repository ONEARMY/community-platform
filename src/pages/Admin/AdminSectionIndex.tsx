import { type AdminCardFact, AdminCardGrid } from './AdminCardGrid';
import { AdminPageHeader } from './AdminPageHeader';
import { ADMIN_SECTIONS } from './adminSections';

interface IProps {
  section: string;
  description: string;
  facts: Record<string, AdminCardFact>;
}

export function AdminSectionIndex({ section, description, facts }: IProps) {
  const pages = ADMIN_SECTIONS.find(({ label }) => label === section)?.pages ?? [];
  const cards = pages
    .filter(({ isOverview }) => !isOverview)
    .map((page) => ({ ...page, fact: facts[page.href] }));
  const groups = [...new Set(cards.map(({ group }) => group))];

  return (
    <div className="flex flex-col gap-6">
      <AdminPageHeader title={section} description={description} />
      {groups.map((group) => (
        <section
          key={group ?? section}
          aria-label={group ?? section}
          className="flex flex-col gap-3"
        >
          {group && <h2 className="font-semibold">{group}</h2>}
          <AdminCardGrid cards={cards.filter((card) => card.group === group)} />
        </section>
      ))}
    </div>
  );
}
