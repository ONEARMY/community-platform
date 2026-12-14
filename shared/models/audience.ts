export type AudienceSegment = 'core' | 'members' | 'active' | 'casual';

export const AUDIENCE_SEGMENT_ORDER: AudienceSegment[] = ['core', 'members', 'active', 'casual'];

export const AUDIENCE_ACTIVE_WINDOW_DAYS = 90;

export interface AudienceSegmentRow {
  profile_id: number;
  segment: AudienceSegment;
}

export interface AudienceSegmentCount {
  segment: AudienceSegment;
  count: number;
  order: number;
}

export interface AudienceSummary {
  total: number;
  segments: AudienceSegmentCount[];
  has_members: boolean;
  has_profile_types: boolean;
  has_messaging: boolean;
}

export interface CasualDetails {
  segment: 'casual';
  last_active: {
    days_91_to_180: number;
    months_6_to_12: number;
    over_12_months: number;
    never: number;
  };
  visited_recently: number;
  signed_up_recently: number;
  were_active_before: number;
  get_emails: number;
  messages_received: number;
  joined_by_year: { year: number; total: number }[];
}

export interface ActiveProfileTypeRow {
  profile_type_id: number;
  name: string;
  display_name: string;
  accounts: number;
  active: number;
  contributed: number;
  messaged: number;
}

export interface ActiveDetails {
  segment: 'active';
  reasons: {
    active_member_profile: number;
    other_profile_type: number;
  };
  contributors: number;
  other_actions_only: number;
  quiet_spaces: number;
  messages: { sent: number; received: number; both: number };
  by_profile_type: ActiveProfileTypeRow[];
  contributions_by_type: {
    comments: number;
    questions: number;
    projects: number;
    research_updates: number;
    remakes: number;
  };
}

export interface MembersDetails {
  segment: 'members';
  by_status: {
    active: number;
    pause_planned: number;
    paused: number;
    set_to_end: number;
  };
  by_tier: { badge_id: number; badge_name: string; display_name: string; total: number }[];
  signup: {
    complete: number;
    no_username: number;
  };
  no_username_by_time: {
    under_1_week: number;
    weeks_1_to_4: number;
    months_1_to_3: number;
    over_3_months: number;
  };
  messages: { sent: number; received: number };
}

export interface CoreAccount {
  profile_id: number;
  username: string | null;
  display_name: string;
  roles: string[];
  last_active: string | null;
}

export interface CoreDetails {
  segment: 'core';
  by_role: { admin: number; editor: number; moderator: number; beta_tester: number };
  accounts: CoreAccount[];
}

export type AudienceDetails = CasualDetails | ActiveDetails | MembersDetails | CoreDetails;

export interface AudienceHighlights {
  members_no_username: number;
  casual_visited_recently: number;
  quiet_spaces: number;
}

export interface AudienceSnapshot {
  snapshot_date: string;
  summary: AudienceSummary;
  highlights: AudienceHighlights;
}

export interface AudienceReport {
  month: string;
  current: AudienceSummary;
  previous: AudienceSummary | null;
  highlights: AudienceHighlights;
  audience_url: string;
}
