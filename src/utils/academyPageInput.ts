import type { JSONContent } from '@tiptap/core';
import type { AcademyMenuPosition } from 'oa-shared';
import type { AcademyPageInput } from 'src/services/academyService.server';
import { extractPlainTextFromTiptapJson } from 'src/utils/extractPlainTextFromTiptapJson';
import { validationError } from 'src/utils/httpException';

const SLUG_PATTERN = /^[a-z0-9_-]+(\/[a-z0-9_-]+)*$/;

const hasMediaNode = (node: JSONContent): boolean => {
  if (
    node.type === 'image' &&
    typeof node.attrs?.src === 'string' &&
    node.attrs.src.trim() !== ''
  ) {
    return true;
  }

  if (
    node.type === 'youtube' &&
    typeof node.attrs?.videoId === 'string' &&
    node.attrs.videoId.trim() !== ''
  ) {
    return true;
  }

  return Boolean(node.content?.some(hasMediaNode));
};

const isEmptyDoc = (doc: JSONContent) => !extractPlainTextFromTiptapJson(doc) && !hasMediaNode(doc);

const toTiptapDoc = (value: unknown): JSONContent | null => {
  if (value === undefined || value === null) {
    return null;
  }

  if (typeof value !== 'object' || (value as JSONContent).type !== 'doc') {
    throw validationError('Invalid content', 'content');
  }

  return value as JSONContent;
};

const toText = (value: unknown) => (typeof value === 'string' ? value.trim() : '');

const toSlug = (value: unknown): string | null | undefined => {
  if (value === undefined) {
    return undefined;
  }

  const slug = toText(value).toLowerCase();

  if (!slug) {
    return null;
  }

  if (!SLUG_PATTERN.test(slug)) {
    throw validationError('Use only letters, numbers, dashes and slashes in the address', 'slug');
  }

  return slug;
};

export const toAcademyPageInput = (body: any): AcademyPageInput => {
  const title = toText(body?.title);
  const content = toTiptapDoc(body?.content);
  const isDraft = body?.isDraft === true;

  if (!isDraft && !title) {
    throw validationError('Title is required', 'title');
  }

  if (!isDraft && (!content || isEmptyDoc(content))) {
    throw validationError('Content is required', 'content');
  }

  return {
    title,
    menuTitle: toText(body?.menuTitle) || null,
    slug: toSlug(body?.slug),
    content,
    isDraft,
  };
};

export const toAcademyMenuPosition = (value: any): AcademyMenuPosition | null | undefined => {
  if (value === undefined || value === null) {
    return value;
  }

  if (!Number.isInteger(value.index) || value.index < 0 || !Number.isInteger(value.level)) {
    throw validationError('Invalid menu position', 'menuPosition');
  }

  return { index: value.index, level: value.level };
};

export const toMenuModifiedAt = (value: unknown): string => {
  if (typeof value !== 'string' || Number.isNaN(Date.parse(value))) {
    throw validationError('The time the menu last changed is required', 'menuModifiedAt');
  }

  return value;
};
