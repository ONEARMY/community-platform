import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from 'oa-shared';
import { contentStateQuery, DEFAULT_STATES } from 'src/utils/contentState';

const LATEST_COUNT = 5;
const PUBLISHED = contentStateQuery(DEFAULT_STATES)!;
const AUTHOR = 'profile:profiles(...identities!inner(username,display_name))';
const LIVE_PATHS = {
  news: '/news',
  projects: '/library',
  research: '/research',
  questions: '/questions',
};

type ContentTable = keyof typeof LIVE_PATHS;

export interface AdminLatestPost {
  id: number;
  type: ContentTable | 'remakes';
  title: string;
  href: string;
  author: string | null;
  publishedAt: string;
}

interface DBAuthor {
  username: string | null;
  display_name: string | null;
}

interface DBPost {
  id: number;
  title: string;
  slug: string;
  published_at: string;
  profile: DBAuthor | null;
}

interface DBRemake {
  id: number;
  created_at: string;
  project: { title: string; slug: string };
  profile: DBAuthor | null;
}

const getAuthorName = (author: DBAuthor | null) => author?.display_name || author?.username || null;

export class AdminLatestServiceServer {
  constructor(private client: SupabaseClient<Database>) {}

  async getLatestPosts(): Promise<AdminLatestPost[]> {
    const posts = await Promise.all([
      this.getContent('news'),
      this.getContent('projects'),
      this.getContent('research'),
      this.getContent('questions'),
      this.getRemakes(),
    ]);

    return posts
      .flat()
      .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))
      .slice(0, LATEST_COUNT);
  }

  private async getContent(type: ContentTable): Promise<AdminLatestPost[]> {
    let query = this.client
      .from(type)
      .select(`id, title, slug, published_at, ${AUTHOR}`)
      .or(PUBLISHED)
      .not('published_at', 'is', null);

    if (type === 'projects') {
      query = query.match({ moderation: 'accepted' });
    }

    const { data, error } = await query
      .order('published_at', { ascending: false })
      .limit(LATEST_COUNT);

    if (error) {
      throw error;
    }

    return (data as unknown as DBPost[]).map((post) => ({
      id: post.id,
      type,
      title: post.title,
      href: `${LIVE_PATHS[type]}/${post.slug}`,
      author: getAuthorName(post.profile),
      publishedAt: post.published_at,
    }));
  }

  private async getRemakes(): Promise<AdminLatestPost[]> {
    const { data, error } = await this.client
      .from('remakes')
      .select(`id, created_at, project:projects!inner(title, slug, deleted), ${AUTHOR}`)
      .not('project.deleted', 'is', true)
      .order('created_at', { ascending: false })
      .limit(LATEST_COUNT);

    if (error) {
      throw error;
    }

    return (data as unknown as DBRemake[]).map((remake) => ({
      id: remake.id,
      type: 'remakes',
      title: remake.project.title,
      href: `${LIVE_PATHS.projects}/${remake.project.slug}#remakes`,
      author: getAuthorName(remake.profile),
      publishedAt: remake.created_at,
    }));
  }
}
