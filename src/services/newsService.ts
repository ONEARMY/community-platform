import type { DBNews, EmailReach, NewsFormData } from 'oa-shared';
import { DBMedia, News, NewsDTO, toNewsContentReach } from 'oa-shared';
import { renderNewsBodyHtml } from 'src/utils/renderNewsBodyHtml';
import { createFormData } from './formDataHelper';

const upsert = async (id: number | null, form: NewsFormData) => {
  const body = createFormData<NewsDTO>({
    title: form.title,
    body: form.body,
    category: Number(form.category?.value) || null,
    heroImage: form.heroImage ? DBMedia.fromPublicMedia(form.heroImage) : null,
    isDraft: form.isDraft,
    profileBadges: form.profileBadges?.filter((pb) => pb !== null).map((pb) => Number(pb)) || null,
    tags: form.tags || null,
    contentReach: toNewsContentReach(form.contentReach),
    poll: form.poll || null,
  });

  const response =
    id === null
      ? await fetch(`/api/news`, {
          method: 'POST',
          body,
        })
      : await fetch(`/api/news/${id}`, {
          method: 'PUT',
          body,
        });

  if (response.status !== 200 && response.status !== 201) {
    const errorData = await response.json().catch(() => ({ error: 'Error saving news' }));
    const errorMessage = errorData.error || errorData.message || 'Error saving news';
    throw new Error(errorMessage, { cause: response.status });
  }

  const data: { news: DBNews } = await response.json();
  const news = News.fromDB(data.news, [], null, null, renderNewsBodyHtml);

  return news;
};

const deleteNews = async (id: number) => {
  const response = await fetch(`/api/news/${id}`, {
    method: 'DELETE',
  });

  if (response.status !== 200 && response.status !== 201) {
    const errorData = await response.json().catch(() => ({ error: 'Error deleting news' }));
    const errorMessage = errorData.error || 'Error deleting news';
    throw new Error(errorMessage, { cause: response.status });
  }
};

const getReachCount = async (badgeIds: string[], reach: EmailReach, signal?: AbortSignal) => {
  const params = new URLSearchParams([
    ['contentReach', reach],
    ...badgeIds.map((id) => ['profileBadges', id]),
  ]);
  const response = await fetch(`/api/news/reach-count?${params}`, { signal });

  if (!response.ok) {
    throw new Error('Error counting readers', { cause: response.status });
  }

  const { count }: { count: number } = await response.json();
  return count;
};

export const newsService = {
  deleteNews,
  getReachCount,
  upsert,
};
