import { UserRole } from './user';

export class TenantSettings {
  siteName: string;
  siteNameShort: string;
  siteDescription: string;
  siteUrl: string;
  messageSignOff: string;
  emailFrom: string;
  siteImage: string;
  noMessaging: boolean;
  libraryHeading: string;
  academyResource: string;
  profileGuidelines: string;
  questionsGuidelines: string;
  supportedModules: string;
  hiddenModules: string;
  colorPrimary: string;
  colorPrimaryHover: string;
  colorAccent: string;
  colorAccentHover: string;
  colorSecondary?: string;
  showImpact: boolean;
  impactMetrics: ImpactMetric[];
  hasMembershipTiers: boolean;
  createResearchRoles: UserRole[];
  gaTrackingId: string;
  pwaIcons?: PWAIcons;
  membershipTerms?: string;
  organisationSignupDescriptionHtml?: string;
  organisationActivity?: string;
  newsCtaTitle?: string;
  newsCtaBody?: string;
  newsCtaImageUrl?: string;
  newsCtaHelpLink?: string;
  growPhotos: string[];
  shareMessage?: string;
  socialSiteDescription?: string;
  socialSiteTitle?: string;
  socialSiteImage?: string;

  constructor(obj: Partial<TenantSettings>) {
    Object.assign(this, obj);
  }
}

export type ImpactMetricTotal = 'sum' | 'latest';

export interface ImpactMetric {
  id: string;
  label: string;
  question: string;
  unit?: string;
  total: ImpactMetricTotal;
  iconUrl?: string;
  highlight?: boolean;
  archived?: boolean;
}

export interface PWAIcons {
  16: string;
  32: string;
  192: string;
  256: string;
  512: string;
}

export type DBDonationSettings = {
  defaultCampaignId?: string;
  defaultDescription?: string;
  defaultImageUrl?: string;
  spaceDescription?: string;
};
