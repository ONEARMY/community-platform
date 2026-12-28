export const REPORT_REASONS = ['bug', 'content', 'login', 'improvement', 'other'] as const;

export type ReportReason = (typeof REPORT_REASONS)[number];

export const REPORT_STATES = ['open', 'closed'] as const;

export type ReportState = (typeof REPORT_STATES)[number];

export const DEFAULT_REPORT_STATES: ReportState[] = ['open'];

export const MAX_SCREENSHOTS = 5;
export const MAX_SCREENSHOTS_MB = 9;
export const REPORT_DETAILS_MAX_LENGTH = 5000;
export const REPORT_PAGE_MAX_LENGTH = 2000;
export const REPORT_NOTE_MAX_LENGTH = 2000;

export const SCREENSHOT_EXTENSIONS: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
};

const PAGE_HASH = '#page=';
const PRIVATE_PARAMS = ['token', 'code'];

export const isReportReason = (reason: unknown): reason is ReportReason =>
  REPORT_REASONS.includes(reason as ReportReason);

const removePrivateCodes = (address: string) => {
  try {
    const url = new URL(address);

    for (const param of PRIVATE_PARAMS) {
      url.searchParams.delete(param);
    }

    return url.href;
  } catch {
    return address;
  }
};

export const getReportedPage = ({ href, hash }: Pick<Location, 'href' | 'hash'>) => {
  const linkedPage = hash.startsWith(PAGE_HASH) ? hash.slice(PAGE_HASH.length) : '';

  return removePrivateCodes(linkedPage || href).slice(0, REPORT_PAGE_MAX_LENGTH);
};

export const getScreenshotsError = (files: File[]) => {
  if (files.length > MAX_SCREENSHOTS) {
    return `You can add up to ${MAX_SCREENSHOTS} screenshots.`;
  }

  if (files.some(({ type }) => !(type in SCREENSHOT_EXTENSIONS))) {
    return 'Screenshots need to be PNG, JPEG, GIF or WebP images.';
  }

  const totalSize = files.reduce((total, { size }) => total + size, 0);

  if (totalSize > MAX_SCREENSHOTS_MB * 1024 * 1024) {
    return `Your screenshots are too large. Keep them under ${MAX_SCREENSHOTS_MB}MB in total.`;
  }
};
