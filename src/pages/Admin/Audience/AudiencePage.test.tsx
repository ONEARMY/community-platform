import '@testing-library/jest-dom/vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { AudienceSummary, CasualDetails } from 'oa-shared';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';
import {
  activeDetails,
  casualDetails,
  coreDetails,
  membersDetails,
  summaryEverythingOn,
  summaryNoMembers,
  summarySingleProfileType,
} from './audience.fixtures';
import { AudiencePage } from './AudiencePage';
import { audienceLabels } from './labels';

const { segmentRules } = audienceLabels;

const renderPage = (summary: AudienceSummary, casual?: CasualDetails) =>
  render(
    <MemoryRouter>
      <AudiencePage summary={summary} casualDetails={casual} />
    </MemoryRouter>,
  );

describe('AudiencePage', () => {
  it('shows the segments biggest first, each with its count and share', () => {
    renderPage(summaryEverythingOn);

    const tabs = screen.getAllByRole('tab');
    expect(tabs).toHaveLength(4);
    expect(tabs[0]).toHaveTextContent(audienceLabels.segmentNames.casual);
    expect(tabs[0]).toHaveTextContent('8,412');
    expect(tabs[0]).toHaveTextContent(audienceLabels.share('58.1%'));
    expect(tabs[1]).toHaveTextContent(audienceLabels.segmentNames.active);
    expect(tabs[2]).toHaveTextContent('1,948');
    expect(tabs[2]).toHaveTextContent(audienceLabels.share('13.4%'));
    expect(tabs[3]).toHaveTextContent(audienceLabels.segmentNames.core);
    expect(tabs[3]).toHaveTextContent(audienceLabels.share('0.2%'));
  });

  it('shows less than 0.1% for a tiny non-zero share', () => {
    renderPage({
      ...summaryEverythingOn,
      total: 1000000,
      segments: [{ segment: 'core', count: 24 }],
    });

    expect(screen.getByRole('tab')).toHaveTextContent(audienceLabels.shareUnderTenthPercent);
  });

  it('shows the heading, intro and total number of accounts', () => {
    renderPage(summaryEverythingOn);

    expect(screen.getByRole('heading', { name: audienceLabels.title })).toBeInTheDocument();
    expect(screen.getByText(audienceLabels.intro)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: audienceLabels.allAccounts('14,490') }),
    ).toBeInTheDocument();
    expect(screen.getByText(audienceLabels.coreNote)).toBeInTheDocument();
    expect(screen.getByText(audienceLabels.chooseSegment)).toBeInTheDocument();
  });

  it('opens Active community first, with its rule', () => {
    renderPage(summaryEverythingOn);

    expect(screen.getByRole('tab', { name: /Active community/ })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText(audienceLabels.rule(3, 4))).toBeInTheDocument();
    expect(
      screen.getByText(audienceLabels.notPaying + segmentRules.active.withProfileTypes, {
        exact: false,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(audienceLabels.ruleSuffix)).toBeInTheDocument();
  });

  it('numbers the rules in checking order, not tile order', async () => {
    const user = userEvent.setup();
    renderPage(summaryEverythingOn);

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));
    expect(screen.getByText(audienceLabels.rule(4, 4))).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Core team/ }));
    expect(screen.getByText(audienceLabels.rule(1, 4))).toBeInTheDocument();
    expect(screen.getByText(segmentRules.core)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Members/ }));
    expect(screen.getByText(audienceLabels.rule(2, 4))).toBeInTheDocument();
    expect(screen.getByText(segmentRules.members)).toBeInTheDocument();
  });

  it('moves between tabs with the arrow keys', async () => {
    const user = userEvent.setup();
    renderPage(summaryEverythingOn);

    screen.getAllByRole('tab')[0].focus();
    await user.keyboard('{ArrowRight}');

    expect(screen.getByRole('tab', { name: /Active community/ })).toHaveFocus();
  });

  it('hides Members, renumbers the rules and drops "Not paying" with no tiers', async () => {
    const user = userEvent.setup();
    renderPage(summaryNoMembers);

    expect(screen.getAllByRole('tab')).toHaveLength(3);
    expect(screen.queryByRole('tab', { name: /Members/ })).not.toBeInTheDocument();
    expect(screen.getByText(audienceLabels.rule(2, 3))).toBeInTheDocument();
    expect(screen.getByText(segmentRules.active.withProfileTypes)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));

    expect(screen.getByText(audienceLabels.rule(3, 3))).toBeInTheDocument();
    expect(screen.getByText(segmentRules.casual.withProfileTypes)).toBeInTheDocument();
  });

  it('uses the shorter rules when only the Member profile type exists', async () => {
    const user = userEvent.setup();
    renderPage(summarySingleProfileType);

    expect(
      screen.getByText(audienceLabels.notPaying + segmentRules.active.memberOnly, {
        exact: false,
      }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));

    expect(
      screen.getByText(audienceLabels.notPaying + segmentRules.casual.memberOnly, {
        exact: false,
      }),
    ).toBeInTheDocument();
  });

  it('uses the shortest rules with no members and one profile type', async () => {
    const user = userEvent.setup();
    renderPage({ ...summaryNoMembers, has_profile_types: false });

    expect(screen.getByText(segmentRules.active.memberOnly)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));

    expect(screen.getByText(segmentRules.casual.memberOnly)).toBeInTheDocument();
  });

  it('shows the same order and rule numbers if the segments arrive unsorted', async () => {
    const user = userEvent.setup();
    renderPage({ ...summaryEverythingOn, segments: [...summaryEverythingOn.segments].reverse() });

    expect(screen.getAllByRole('tab')[0]).toHaveTextContent(audienceLabels.segmentNames.casual);

    await user.click(screen.getByRole('tab', { name: /Members/ }));

    expect(screen.getByText(audienceLabels.rule(2, 4))).toBeInTheDocument();
  });

  it('still shows the heading and footer when there are no segments', () => {
    renderPage({ ...summaryEverythingOn, total: 0, segments: [] });

    expect(screen.getByRole('heading', { name: audienceLabels.title })).toBeInTheDocument();
    expect(screen.queryAllByRole('tab')).toHaveLength(0);
    expect(screen.getByText(audienceLabels.activeHeading)).toBeInTheDocument();
  });

  it('shows the casual details under the Casual community rule', async () => {
    const user = userEvent.setup();
    renderPage(summaryEverythingOn, casualDetails);

    expect(
      screen.queryByRole('heading', { name: audienceLabels.whoHeading }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));

    expect(
      screen.getByRole('heading', { name: audienceLabels.whoHeading }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: audienceLabels.messagesHeading }),
    ).toBeInTheDocument();
  });

  it('shows only the rule when there are no casual details', async () => {
    const user = userEvent.setup();
    renderPage(summaryEverythingOn);

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));

    expect(screen.getByText(audienceLabels.rule(4, 4))).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: audienceLabels.whoHeading }),
    ).not.toBeInTheDocument();
  });

  it('hides casual messages when the community has no messaging', async () => {
    const user = userEvent.setup();
    renderPage({ ...summaryEverythingOn, has_messaging: false }, casualDetails);

    await user.click(screen.getByRole('tab', { name: /Casual community/ }));

    expect(
      screen.getByRole('heading', { name: audienceLabels.whoHeading }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('heading', { name: audienceLabels.messagesHeading }),
    ).not.toBeInTheDocument();
  });

  it('shows the details of each segment when it is chosen', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <AudiencePage
          summary={summaryEverythingOn}
          activeDetails={activeDetails}
          coreDetails={coreDetails}
          membersDetails={membersDetails}
        />
      </MemoryRouter>,
    );

    expect(
      screen.getByRole('heading', { name: audienceLabels.active.aboutProfileTypes.heading }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Members/ }));
    expect(
      screen.getByRole('heading', { name: audienceLabels.members.aboutHeading }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Core team/ }));
    expect(
      screen.getByRole('heading', { name: audienceLabels.core.aboutHeading }),
    ).toBeInTheDocument();
  });

  it('explains what counts as active', () => {
    renderPage(summaryEverythingOn);

    expect(screen.getByRole('heading', { name: audienceLabels.activeHeading })).toBeInTheDocument();
    for (const { title, items } of audienceLabels.activeGroups) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
      expect(screen.getByText(items[0])).toBeInTheDocument();
    }
  });
});
