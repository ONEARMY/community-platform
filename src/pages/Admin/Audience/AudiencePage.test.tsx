import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import {
  summaryEverythingOn,
  summaryNoMembers,
  summarySingleProfileType,
} from './audience.fixtures';
import { AudiencePage } from './AudiencePage';
import { audienceLabels } from './labels';

describe('AudiencePage', () => {
  it('shows one tab per segment with its count and share', () => {
    render(<AudiencePage summary={summaryEverythingOn} />);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(4);
    expect(tabs[0]).toHaveTextContent(audienceLabels.segmentNames.core);
    expect(tabs[0]).toHaveTextContent('24');
    expect(tabs[0]).toHaveTextContent(audienceLabels.shareUnderOnePercent);
    expect(tabs[1]).toHaveTextContent('1,948');
    expect(tabs[1]).toHaveTextContent(audienceLabels.share(13));
    expect(tabs[3]).toHaveTextContent('8,412');
  });

  it('shows the total number of accounts', () => {
    render(<AudiencePage summary={summaryEverythingOn} />);

    expect(screen.getByText(audienceLabels.allAccounts)).toBeInTheDocument();
    expect(screen.getByText('14,490')).toBeInTheDocument();
  });

  it('opens the rule of the selected segment', async () => {
    const user = userEvent.setup();
    render(<AudiencePage summary={summaryEverythingOn} />);

    expect(screen.getByText(audienceLabels.rule(1, 4))).toBeInTheDocument();
    expect(screen.getByText(audienceLabels.segmentRules.core)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Active community/ }));

    expect(screen.getByText(audienceLabels.rule(3, 4))).toBeInTheDocument();
    expect(
      screen.getByText(audienceLabels.segmentRules.active.withProfileTypes),
    ).toBeInTheDocument();
  });

  it('moves between tabs with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<AudiencePage summary={summaryEverythingOn} />);

    screen.getAllByRole('tab')[0].focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: /Members/ })).toHaveFocus();
  });

  it('hides Members and renumbers the rules when there are no tiers', async () => {
    const user = userEvent.setup();
    render(<AudiencePage summary={summaryNoMembers} />);

    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.queryByRole('tab', { name: /Members/ })).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));

    expect(screen.getByText(audienceLabels.rule(3, 3))).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /Active community/ }));
    expect(
      screen.getByText(audienceLabels.segmentRules.active.withoutMembers),
    ).toBeInTheDocument();
  });

  it('uses the shorter active rule when only the Member profile type exists', async () => {
    const user = userEvent.setup();
    render(<AudiencePage summary={summarySingleProfileType} />);

    await user.click(screen.getByRole('tab', { name: /Active community/ }));

    expect(screen.getByText(audienceLabels.segmentRules.active.memberOnly)).toBeInTheDocument();
  });

  it('uses the shortest active rule with no members and one profile type', async () => {
    const user = userEvent.setup();
    render(<AudiencePage summary={{ ...summaryNoMembers, has_profile_types: false }} />);

    await user.click(screen.getByRole('tab', { name: /Active community/ }));

    expect(
      screen.getByText(audienceLabels.segmentRules.active.withoutMembersMemberOnly),
    ).toBeInTheDocument();
  });

  it('numbers the rules in segment order even if the segments arrive unsorted', async () => {
    const user = userEvent.setup();
    render(
      <AudiencePage
        summary={{ ...summaryEverythingOn, segments: [...summaryEverythingOn.segments].reverse() }}
      />,
    );

    const tabs = screen.getAllByRole('tab');
    expect(tabs[0]).toHaveTextContent(audienceLabels.segmentNames.core);

    await user.click(screen.getByRole('tab', { name: /Members/ }));

    expect(screen.getByText(audienceLabels.rule(2, 4))).toBeInTheDocument();
  });

  it('still shows the heading and footer when there are no segments', () => {
    render(<AudiencePage summary={{ ...summaryEverythingOn, total: 0, segments: [] }} />);

    expect(screen.getByRole('heading', { name: audienceLabels.title })).toBeInTheDocument();
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
    expect(screen.getByText(audienceLabels.activeHeading)).toBeInTheDocument();
  });

  it('explains what counts as active', () => {
    render(<AudiencePage summary={summaryEverythingOn} />);

    expect(screen.getByText(audienceLabels.activeHeading)).toBeInTheDocument();
    expect(screen.getByText(audienceLabels.activeBody)).toBeInTheDocument();
  });
});
