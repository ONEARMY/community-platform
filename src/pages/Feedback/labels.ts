import type { ReportReason } from 'src/services/problemReports';

export const reportReasonLabels = {
  bug: 'I found a website bug',
  content: 'I found a typo or broken link',
  login: "I can't log in",
  improvement: 'I think something could be better',
  other: 'Other',
} satisfies Record<ReportReason, string>;

export const feedbackLabels = {
  title: 'Report a problem',
  description:
    "Tell us what went wrong, or what could be better. If we have questions, we'll email you.",
  sentTitle: 'Thanks for your report',
  sentDescription: "Our team can see it now. If we have questions, we'll email you.",
};
