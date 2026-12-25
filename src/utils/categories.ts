import type { Category } from 'oa-shared';

export interface CategoryUsage {
  projects: number;
  questions: number;
  research: number;
  news: number;
}

export interface AdminCategory {
  category: Category;
  usage: CategoryUsage;
}

const countLabel = (count: number, singular: string, plural: string) =>
  count ? `${count} ${count === 1 ? singular : plural}` : null;

export const getCategoryDeleteError = (id: number, categories: AdminCategory[]) => {
  const usage = categories.find(({ category }) => category.id === id)?.usage;

  if (!usage) {
    return null;
  }

  const usedBy = [
    countLabel(usage.projects, 'project', 'projects'),
    countLabel(usage.questions, 'question', 'questions'),
    countLabel(usage.research, 'research post', 'research posts'),
    countLabel(usage.news, 'news post', 'news posts'),
  ].filter(Boolean);

  if (!usedBy.length) {
    return null;
  }

  const total = usage.projects + usage.questions + usage.research + usage.news;

  return `Used by ${usedBy.join(', ')}. Move ${total === 1 ? 'it' : 'them'} to another category before deleting it.`;
};
