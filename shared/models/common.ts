export type FetchState = 'idle' | 'fetching' | 'completed';

export interface ILatLng {
  lat: number;
  lng: number;
}

export type Collaborator = {
  countryCode?: string | null;
  userName: string | null;
  isVerified: boolean;
};

export const ContentTypes = ['questions', 'projects', 'research', 'news'] as const;
export type ContentType = (typeof ContentTypes)[number];

export function isContentType(value: string | undefined): value is ContentType {
  return ContentTypes.includes(value as ContentType);
}

export const UsefulContentTypes = [
  'questions',
  'projects',
  'research',
  'news',
  'comments',
] as const;
export type UsefulContentType = (typeof UsefulContentTypes)[number];

export function isUsefulContentType(value: string | undefined): value is UsefulContentType {
  return UsefulContentTypes.includes(value as UsefulContentType);
}

export const DiscussionContentTypes = [
  'questions',
  'projects',
  'research_updates',
  'news',
] as const;
export type DiscussionContentType = (typeof DiscussionContentTypes)[number];

export type SubscribableContentTypes =
  | 'comments'
  | 'questions'
  | 'projects'
  | 'research'
  | 'research_updates'
  | 'news';
